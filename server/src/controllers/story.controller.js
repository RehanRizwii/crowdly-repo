import Story from '../models/Story.js'
import User from '../models/User.js'

export async function createStory (req, res) {
  if (!req.file) return res.status(400).json({ message: 'Media is required' })
  const mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image'
  const text = req.body.text || ''
  const font = req.body.font || ''
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

  const story = await Story.create({
    author: req.user.id,
    mediaUrl: '/uploads/' + req.file.filename,
    mediaType,
    text,
    font,
    expiresAt
  })
  res.status(201).json(story)
}

export async function getFeedStories (req, res) {
  const me = await User.findById(req.user.id).select('following')
  const authors = [req.user.id].concat(me.following)
  const now = new Date()
  const stories = await Story.find({ author: { $in: authors }, expiresAt: { $gt: now }, isArchived: { $ne: true } })
    .sort({ createdAt: -1 })
    .populate('author', 'username name avatarUrl')
    .limit(200)
  res.json(stories)
}

export async function getUserStories (req, res) {
  const user = await User.findOne({ username: req.params.username })
  if (!user) return res.status(404).json({ message: 'User not found' })
  const now = new Date()
  const stories = await Story.find({ author: user._id, expiresAt: { $gt: now }, isArchived: { $ne: true } })
    .sort({ createdAt: -1 })
    .populate('author', 'username name avatarUrl')
  res.json(stories)
}

export async function archiveStory (req, res) {
  const story = await Story.findById(req.params.id)
  if (!story) return res.status(404).json({ message: 'Story not found' })
  if (String(story.author) !== String(req.user.id)) return res.status(403).json({ message: 'Not allowed' })
  story.isArchived = true
  await story.save()
  res.json({ success: true })
}

export async function unarchiveStory (req, res) {
  const story = await Story.findById(req.params.id)
  if (!story) return res.status(404).json({ message: 'Story not found' })
  if (String(story.author) !== String(req.user.id)) return res.status(403).json({ message: 'Not allowed' })
  story.isArchived = false
  await story.save()
  res.json({ success: true })
}

export async function getMyArchivedStories (req, res) {
  const stories = await Story.find({ author: req.user.id, isArchived: true }).sort({ createdAt: -1 })
  res.json(stories)
}
