import Comment from '../models/Comment.js'
import Post from '../models/Post.js'
import { notifyComment } from '../realtime/notifications.js'

export async function addComment (req, res) {
  const post = await Post.findById(req.params.postId)
  if (!post) return res.status(404).json({ message: 'Post not found' })
  const comment = await Comment.create({
    post: post._id,
    author: req.user.id,
    text: req.body.text || ''
  })
  await comment.populate('author', 'username name avatarUrl')
  try { await notifyComment({ recipientId: post.author, actorId: req.user.id, postId: post._id }) } catch {}
  res.status(201).json(comment)
}

export async function getComments (req, res) {
  const comments = await Comment.find({ post: req.params.postId }).sort({ createdAt: -1 }).populate('author', 'username name avatarUrl')
  res.json(comments)
}
