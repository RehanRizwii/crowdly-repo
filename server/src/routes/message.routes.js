import { Router } from 'express'
import mongoose from 'mongoose'
import { protect } from '../middleware/auth.js'
import { ensureAIUser, generateAIReply, generateAIReplyAdvanced } from '../utils/ai.js'

// Minimal in-file schemas to avoid multiple file changes in this step
const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
  lastMessageText: { type: String },
  lastMessageSender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastMessageAt: { type: Date }
}, { timestamps: true }))

const Message = mongoose.models.Message || mongoose.model('Message', new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, trim: true, maxlength: 4000 },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true }))

const router = Router()

// Create or find a conversation (optionally send first message)
router.post('/', protect, async (req, res) => {
  const me = req.user.id
  const { toUserId, text } = req.body
  if (!toUserId) return res.status(400).json({ message: 'toUserId is required' })
  if (String(toUserId) === String(me)) return res.status(400).json({ message: 'Cannot start a conversation with yourself' })

  // Find existing conversation with both users (exactly 2 participants)
  let convo = await Conversation.findOne({
    participants: { $all: [me, toUserId], $size: 2 }
  })

  if (!convo) {
    convo = await Conversation.create({ participants: [me, toUserId] })
  }

  let message = null
  if (text && text.trim()) {
    message = await Message.create({ conversation: convo._id, sender: me, text: text.trim(), readBy: [me] })
  }

  // If chatting with AI and text was provided, generate immediate reply
  const aiUser = await ensureAIUser().catch(() => null)
  if (aiUser && String(toUserId) === String(aiUser._id) && text && text.trim()) {
    try {
      const recent = await Message.find({ conversation: convo._id }).sort({ createdAt: -1 }).limit(8).populate('sender', 'username')
      const chat = [
        { role: 'system', content: 'You are My AI, a friendly and helpful assistant inside rizgram. Keep replies concise and helpful.' }
      ]
      for (const m of recent.reverse()) {
        chat.push({ role: String(m.sender) === String(aiUser._id) ? 'assistant' : 'user', content: m.text })
      }
      chat.push({ role: 'user', content: text })
      const reply = await generateAIReplyAdvanced({ messages: chat })
      const replyMsg = await Message.create({ conversation: convo._id, sender: aiUser._id, text: reply, readBy: [aiUser._id] })
      convo.lastMessageText = replyMsg.text
      convo.lastMessageSender = aiUser._id
      convo.lastMessageAt = replyMsg.createdAt
      await convo.save()
    } catch {
      if (message) {
        convo.lastMessageText = message.text
        convo.lastMessageSender = me
        convo.lastMessageAt = message.createdAt
        await convo.save()
      }
    }
  } else if (message) {
    convo.lastMessageText = message.text
    convo.lastMessageSender = me
    convo.lastMessageAt = message.createdAt
    await convo.save()
  }

  const populated = await Conversation.findById(convo._id).populate('participants', 'username name avatarUrl')
  res.status(message ? 201 : 200).json({ conversation: populated, message })
})

// List my conversations
router.get('/conversations', protect, async (req, res) => {
  const me = req.user.id
  const aiUser = await ensureAIUser().catch(() => null)
  // Ensure a conversation with My AI exists for everyone lazily
  if (aiUser) {
    const existing = await Conversation.findOne({ participants: { $all: [me, aiUser._id], $size: 2 } })
    if (!existing) {
      await Conversation.create({ participants: [me, aiUser._id] })
    }
  }
  const convos = await Conversation.find({ participants: me })
    .sort({ lastMessageAt: -1, updatedAt: -1 })
    .populate('participants', 'username name avatarUrl')
    .limit(50)
  res.json(convos)
})

// Get messages in a conversation (paginated)
router.get('/:conversationId', protect, async (req, res) => {
  const me = req.user.id
  const { conversationId } = req.params
  const { limit = 30, before } = req.query

  const convo = await Conversation.findById(conversationId)
  if (!convo) return res.status(404).json({ message: 'Conversation not found' })
  const isParticipant = convo.participants.some(p => String(p) === String(me))
  if (!isParticipant) return res.status(403).json({ message: 'Forbidden' })

  const q = { conversation: conversationId }
  if (before) q.createdAt = { $lt: new Date(before) }

  const messages = await Message.find(q)
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .populate('sender', 'username name avatarUrl')

  res.json(messages.reverse())
})

// Send a message
router.post('/:conversationId', protect, async (req, res) => {
  const me = req.user.id
  const { conversationId } = req.params
  const { text } = req.body
  if (!text || !text.trim()) return res.status(400).json({ message: 'Text is required' })

  const convo = await Conversation.findById(conversationId)
  if (!convo) return res.status(404).json({ message: 'Conversation not found' })
  const isParticipant = convo.participants.some(p => String(p) === String(me))
  if (!isParticipant) return res.status(403).json({ message: 'Forbidden' })

  const message = await Message.create({ conversation: convo._id, sender: me, text: text.trim(), readBy: [me] })
  let populated = await Message.findById(message._id).populate('sender', 'username name avatarUrl')

  // If the other participant is the AI, auto-reply immediately
  const aiUser = await ensureAIUser().catch(() => null)
  const other = (convo.participants || []).find(p => String(p) !== String(me))
  if (aiUser && String(other) === String(aiUser._id)) {
    try {
      const recent = await Message.find({ conversation: convo._id }).sort({ createdAt: -1 }).limit(8).populate('sender', 'username')
      const chat = [
        { role: 'system', content: 'You are My AI, a friendly and helpful assistant inside rizgram. Keep replies concise and helpful.' }
      ]
      for (const m of recent.reverse()) {
        chat.push({ role: String(m.sender) === String(aiUser._id) ? 'assistant' : 'user', content: m.text })
      }
      chat.push({ role: 'user', content: text })
      const replyText = await generateAIReplyAdvanced({ messages: chat })
      const reply = await Message.create({ conversation: convo._id, sender: aiUser._id, text: replyText, readBy: [aiUser._id] })
      convo.lastMessageText = reply.text
      convo.lastMessageSender = aiUser._id
      convo.lastMessageAt = reply.createdAt
      await convo.save()
    } catch {}
  } else {
    convo.lastMessageText = message.text
    convo.lastMessageSender = me
    convo.lastMessageAt = message.createdAt
    await convo.save()
  }

  res.status(201).json(populated)
})

// Mark messages as read in a conversation
router.post('/:conversationId/read', protect, async (req, res) => {
  const me = req.user.id
  const { conversationId } = req.params
  const convo = await Conversation.findById(conversationId)
  if (!convo) return res.status(404).json({ message: 'Conversation not found' })
  const isParticipant = convo.participants.some(p => String(p) === String(me))
  if (!isParticipant) return res.status(403).json({ message: 'Forbidden' })

  await Message.updateMany({ conversation: conversationId, sender: { $ne: me }, readBy: { $ne: me } }, { $addToSet: { readBy: me } })
  res.json({ ok: true })
})

export default router
