import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export function protect (req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorized' })
  const token = header.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsecret')
    req.user = { id: decoded.id }
    next()
  } catch (e) {
    return res.status(401).json({ message: 'Token invalid' })
  }
}
