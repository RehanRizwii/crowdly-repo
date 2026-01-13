import Post from '../models/Post.js'
import User from '../models/User.js'
import Comment from '../models/Comment.js'
import { notifyLike } from '../realtime/notifications.js'

export async function createPost (req, res) {
  if (!req.file) return res.status(400).json({ message: 'Image is required' })
  const caption = req.body.caption || ''
  const post = await Post.create({
    author: req.user.id,
    caption,
    imageUrl: '/uploads/' + req.file.filename
  })
  res.status(201).json(post)
}

export async function getFeed (req, res) {
  const me = await User.findById(req.user.id).select('following')
  const authors = [req.user.id].concat(me.following)
  const posts = await Post.find({ author: { $in: authors }, isArchived: { $ne: true } }).sort({ createdAt: -1 }).populate('author', 'username name avatarUrl').limit(50)
  res.json(posts)
}

export async function getUserPosts (req, res) {
  const user = await User.findOne({ username: req.params.username })
  if (!user) return res.status(404).json({ message: 'User not found' })
  const posts = await Post.find({ author: user._id, isArchived: { $ne: true } }).sort({ createdAt: -1 }).populate('author', 'username name avatarUrl')
  res.json(posts)
}

export async function getPost (req, res) {
  const post = await Post.findById(req.params.id).populate('author', 'username name avatarUrl')
  if (!post) return res.status(404).json({ message: 'Post not found' })
  res.json(post)
}

export async function toggleLike (req, res) {
  const post = await Post.findById(req.params.id)
  if (!post) return res.status(404).json({ message: 'Post not found' })
  const liked = post.likes.some(id => String(id) === String(req.user.id))
  if (liked) post.likes.pull(req.user.id)
  else post.likes.addToSet(req.user.id)
  await post.save()

  // Notify post author when someone likes
  try {
    if (!liked) {
      await notifyLike({ recipientId: post.author, actorId: req.user.id, postId: post._id })
    }
  } catch {}

  res.json({ liked: !liked, likesCount: post.likes.length })
}

export async function archivePost (req, res) {
  const post = await Post.findById(req.params.id)
  if (!post) return res.status(404).json({ message: 'Post not found' })
  if (String(post.author) !== String(req.user.id)) return res.status(403).json({ message: 'Not allowed' })
  post.isArchived = true
  await post.save()
  res.json({ success: true })
}

export async function unarchivePost (req, res) {
  const post = await Post.findById(req.params.id)
  if (!post) return res.status(404).json({ message: 'Post not found' })
  if (String(post.author) !== String(req.user.id)) return res.status(403).json({ message: 'Not allowed' })
  post.isArchived = false
  await post.save()
  res.json({ success: true })
}

export async function getMyArchivedPosts (req, res) {
  const posts = await Post.find({ author: req.user.id, isArchived: true }).sort({ createdAt: -1 })
  res.json(posts)
}

export async function deletePost (req, res) {
  const post = await Post.findById(req.params.id)
  if (!post) return res.status(404).json({ message: 'Post not found' })
  if (String(post.author) !== String(req.user.id)) return res.status(403).json({ message: 'Not allowed' })
  await Comment.deleteMany({ post: post._id })
  await post.deleteOne()
  res.json({ success: true })
}
