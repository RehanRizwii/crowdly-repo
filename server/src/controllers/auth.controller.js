import { validationResult } from 'express-validator'
import User from '../models/User.js'
import { generateToken } from '../utils/generateToken.js'

function escapeRegex (str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function register (req, res) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
  try {
    let { username, email, password, name } = req.body
    username = String(username || '').trim()
    email = String(email || '').trim().toLowerCase()
    password = String(password || '')
    name = String(name || '').trim()

    const exists = await User.findOne({ $or: [{ email }, { username }] })
    if (exists) return res.status(400).json({ message: 'User already exists' })

    const user = await User.create({ username, email, password, name })
    const token = generateToken(user._id)
    return res.status(201).json({ token, user: { id: user._id, username: user.username, email: user.email, name: user.name, avatarUrl: user.avatarUrl, isPrivate: user.isPrivate } })
  } catch (err) {
    // Handle duplicate key error from Mongo (race condition or index enforcement)
    if (err && err.code === 11000) {
      const field = Object.keys((err.keyPattern || {}))[0] || 'field'
      return res.status(400).json({ message: `${field} already in use` })
    }
    return res.status(500).json({ message: 'Registration failed' })
  }
}

export async function login (req, res) {
  try {
    let { emailOrUsername = '', password = '' } = req.body
    emailOrUsername = String(emailOrUsername).trim()
    password = String(password)

    if (!emailOrUsername || !password) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }

    let query
    if (emailOrUsername.includes('@')) {
      // Email login: compare in lowercase
      query = { email: emailOrUsername.toLowerCase() }
    } else {
      // Username login: case-insensitive exact match
      query = { username: new RegExp('^' + escapeRegex(emailOrUsername) + '$', 'i') }
    }

    const user = await User.findOne(query).select('+password')
    if (!user) return res.status(400).json({ message: 'Invalid credentials' })

    const match = await user.matchPassword(password)
    if (!match) return res.status(400).json({ message: 'Invalid credentials' })

    const token = generateToken(user._id)
    return res.json({ token, user: { id: user._id, username: user.username, email: user.email, name: user.name, avatarUrl: user.avatarUrl, isPrivate: user.isPrivate } })
  } catch (err) {
    return res.status(500).json({ message: 'Login failed' })
  }
}

export async function me (req, res) {
  const user = await User.findById(req.user.id).select('-password')
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json({ id: user._id, username: user.username, email: user.email, name: user.name, avatarUrl: user.avatarUrl, isPrivate: user.isPrivate })
}
