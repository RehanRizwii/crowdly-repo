import express from 'express'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'

// Notification schema (in-file to keep integration simple)
// type: 'like' | 'comment' | 'follow'
// entityType: 'post' | 'story' | 'user'
const NotificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true }, // recipient
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['like', 'comment', 'follow'], required: true },
  entityType: { type: String, enum: ['post', 'story', 'user'], required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
  message: { type: String, trim: true },
  read: { type: Boolean, default: false }
}, { timestamps: true })

// Reuse model if already compiled (nodemon/dev)
const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema)

// SSE clients pool
const clients = new Map() // userId => Set(res)

function addClient (userId, res) {
  const set = clients.get(String(userId)) || new Set()
  set.add(res)
  clients.set(String(userId), set)
}

function removeClient (userId, res) {
  const set = clients.get(String(userId))
  if (!set) return
  set.delete(res)
  if (set.size === 0) clients.delete(String(userId))
}

function sendToUser (userId, event) {
  const set = clients.get(String(userId))
  if (!set || set.size === 0) return
  const payload = `data: ${JSON.stringify(event)}\n\n`
  for (const res of set) {
    try { res.write(payload) } catch {}
  }
}

function authenticate (req) {
  const header = req.headers.authorization
  const token = (req.query.token && String(req.query.token)) || (header && header.startsWith('Bearer ') ? header.split(' ')[1] : '')
  if (!token) return null
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsecret')
    return decoded && decoded.id ? String(decoded.id) : null
  } catch {
    return null
  }
}

// Express Router
const router = express.Router()

// Auth middleware specific to this module
router.use((req, res, next) => {
  if (req.path === '/notifications/stream') return next() // stream authenticates per-connection
  const userId = authenticate(req)
  if (!userId) return res.status(401).json({ message: 'Not authorized' })
  req.userId = userId
  next()
})

// List notifications
router.get('/notifications', async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 20), 100)
  const items = await Notification.find({ user: req.userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('actor', 'username name avatarUrl')
  res.json(items)
})

// Mark all as read (or specific id if provided)
router.post('/notifications/read', async (req, res) => {
  const { id } = req.body || {}
  if (id) {
    await Notification.updateOne({ _id: id, user: req.userId }, { $set: { read: true } })
  } else {
    await Notification.updateMany({ user: req.userId, read: false }, { $set: { read: true } })
  }
  res.json({ ok: true })
})

// SSE stream for real-time notifications
router.get('/notifications/stream', async (req, res) => {
  const userId = authenticate(req)
  if (!userId) return res.status(401).end()

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders && res.flushHeaders()

  // initial hello
  res.write(`data: ${JSON.stringify({ type: 'hello', ts: Date.now() })}\n\n`)

  addClient(userId, res)

  const hb = setInterval(() => {
    try { res.write(':\\n\n') } catch {}
  }, 25000)

  req.on('close', () => {
    clearInterval(hb)
    removeClient(userId, res)
    try { res.end() } catch {}
  })
})

// Public API to emit notifications from controllers
export async function notifyLike ({ recipientId, actorId, postId, message }) {
  if (String(recipientId) === String(actorId)) return // don't notify self
  const doc = await Notification.create({
    user: recipientId,
    actor: actorId,
    type: 'like',
    entityType: 'post',
    entityId: postId,
    message: message || 'liked your post'
  })
  const populated = await Notification.findById(doc._id).populate('actor', 'username name avatarUrl')
  sendToUser(recipientId, populated)
  return populated
}

export async function notifyComment ({ recipientId, actorId, postId, message }) {
  if (String(recipientId) === String(actorId)) return
  const doc = await Notification.create({
    user: recipientId,
    actor: actorId,
    type: 'comment',
    entityType: 'post',
    entityId: postId,
    message: message || 'commented on your post'
  })
  const populated = await Notification.findById(doc._id).populate('actor', 'username name avatarUrl')
  sendToUser(recipientId, populated)
  return populated
}

export async function notifyFollow ({ recipientId, actorId, message }) {
  if (String(recipientId) === String(actorId)) return
  const doc = await Notification.create({
    user: recipientId,
    actor: actorId,
    type: 'follow',
    entityType: 'user',
    entityId: actorId,
    message: message || 'started following you'
  })
  const populated = await Notification.findById(doc._id).populate('actor', 'username name avatarUrl')
  sendToUser(recipientId, populated)
  return populated
}

export function registerNotifications (app) {
  // Mount under /api
  app.use('/api', router)
}
