import User from '../models/User.js'
import { notifyFollow } from '../realtime/notifications.js'

export async function getProfile (req, res) {
  const { username } = req.params
  const user = await User.findOne({ username }).select('-password').populate('followers following', 'username name avatarUrl')
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json(user)
}

export async function updateProfile (req, res) {
  const updates = { name: req.body.name, bio: req.body.bio }
  if (req.file) updates.avatarUrl = '/uploads/' + req.file.filename
  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password')
  res.json(user)
}

export async function updatePrivacy (req, res) {
  const { isPrivate } = req.body
  const user = await User.findByIdAndUpdate(req.user.id, { isPrivate: !!isPrivate }, { new: true }).select('-password')
  res.json({ isPrivate: user.isPrivate })
}

export async function changePassword (req, res) {
  const { currentPassword, newPassword } = req.body
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Invalid password payload' })
  }
  const user = await User.findById(req.user.id).select('+password')
  if (!user) return res.status(404).json({ message: 'User not found' })
  const match = await user.matchPassword(currentPassword)
  if (!match) return res.status(400).json({ message: 'Current password is incorrect' })
  user.password = newPassword
  await user.save()
  res.json({ message: 'Password updated' })
}

export async function follow (req, res) {
  const targetUsername = req.params.username
  const target = await User.findOne({ username: targetUsername })
  if (!target) return res.status(404).json({ message: 'User not found' })
  if (String(target._id) === String(req.user.id)) return res.status(400).json({ message: 'Cannot follow yourself' })
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { following: target._id } })
  await User.findByIdAndUpdate(target._id, { $addToSet: { followers: req.user.id } })
  try { await notifyFollow({ recipientId: target._id, actorId: req.user.id }) } catch {}
  res.json({ message: 'Followed' })
}

export async function unfollow (req, res) {
  const target = await User.findOne({ username: req.params.username })
  if (!target) return res.status(404).json({ message: 'User not found' })
  await User.findByIdAndUpdate(req.user.id, { $pull: { following: target._id } })
  await User.findByIdAndUpdate(target._id, { $pull: { followers: req.user.id } })
  res.json({ message: 'Unfollowed' })
}

export async function searchUsers (req, res) {
  const q = req.query.q || ''
  const users = await User.find({ username: { $regex: q, $options: 'i' } }).limit(20).select('username name avatarUrl')
  res.json(users)
}
