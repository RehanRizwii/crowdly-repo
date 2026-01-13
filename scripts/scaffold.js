/*
  Instagram Clone - MERN + Tailwind scaffolder
  How to use:
  1) node scripts/scaffold.js
  2) cd server && npm install
     cd ../client && npm install
  3) Create server/.env from server/.env.example
  4) Run backend: npm run dev (in server)
     Run frontend: npm run dev (in client)
*/

import fs from 'fs'
import path from 'path'

function ensureDir(filePath) {
  const dir = path.dirname(filePath)
  fs.mkdirSync(dir, { recursive: true })
}

function write(filePath, content) {
  ensureDir(filePath)
  fs.writeFileSync(filePath, content, 'utf8')
  console.log('Wrote', filePath)
}

const files = {
  // Root files
  'package.json': `{
  "name": "instagram-clone",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm --prefix server run dev\" \"npm --prefix client run dev\"",
    "install:all": "npm --prefix server install && npm --prefix client install",
    "build": "npm --prefix client run build",
    "start": "npm --prefix server run start"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
`,
  'README.md': `Instagram Clone - MERN + Tailwind

Stack:
- Backend: Node.js, Express, MongoDB, Mongoose, JWT Auth, Multer uploads
- Frontend: React (Vite), Tailwind CSS, React Router, Axios

Quick start:
1) node scripts/scaffold.js
2) cd server && npm install
3) cd ../client && npm install
4) Copy server/.env.example to server/.env and adjust values
5) Start backend: cd server && npm run dev
6) Start frontend: cd ../client && npm run dev

API base URL: http://localhost:5000
Frontend dev URL: http://localhost:5173
`,

  // Server
  'server/package.json': `{
  "name": "instagram-clone-server",
  "version": "0.1.0",
  "type": "module",
  "main": "src/index.js",
  "scripts": {
    "dev": "nodemon src/index.js",
    "start": "node src/index.js",
    "lint": "eslint ."
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.1",
    "express": "^4.19.2",
    "express-validator": "^7.0.1",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.6.0",
    "morgan": "^1.10.0",
    "multer": "^1.4.5-lts.1"
  },
  "devDependencies": {
    "eslint": "^8.57.0",
    "eslint-config-standard": "^17.1.0",
    "eslint-plugin-import": "^2.29.1",
    "eslint-plugin-n": "^16.6.2",
    "eslint-plugin-promise": "^6.1.1",
    "nodemon": "^3.1.4"
  }
}
`,
  'server/.env.example': `PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/instagram_clone
JWT_SECRET=supersecret
CLIENT_ORIGIN=http://localhost:5173
`,
  'server/README.md': `Backend (Express + MongoDB)

Scripts:
- npm run dev
- npm start

Environment:
- Copy .env.example to .env
`,
  'server/src/index.js': `import app from './app.js'
import { connectDB } from './config/db.js'

const PORT = process.env.PORT || 5000

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log('Server running on port ' + PORT))
  })
  .catch((err) => {
    console.error('DB connection failed:', err)
    process.exit(1)
  })
`,
  'server/src/app.js': `import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import postRoutes from './routes/post.routes.js'
import commentRoutes from './routes/comment.routes.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

dotenv.config()

const app = express()
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }))
app.use(express.json())
app.use(morgan('dev'))

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.get('/', (req, res) => res.json({ status: 'ok', service: 'instagram-clone' }))

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/comments', commentRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
`,
  'server/src/config/db.js': `import mongoose from 'mongoose'

export async function connectDB () {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/instagram_clone'
  mongoose.set('strictQuery', true)
  await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || undefined })
  console.log('MongoDB connected')
}
`,
  'server/src/models/User.js': `import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, index: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  name: { type: String, trim: true },
  bio: { type: String, trim: true, maxlength: 160 },
  avatarUrl: { type: String },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

userSchema.methods.matchPassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

export default mongoose.model('User', userSchema)
`,
  'server/src/models/Post.js': `import mongoose from 'mongoose'

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  caption: { type: String, trim: true, maxlength: 2200 },
  imageUrl: { type: String, required: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true })

export default mongoose.model('Post', postSchema)
`,
  'server/src/models/Comment.js': `import mongoose from 'mongoose'

const commentSchema = new mongoose.Schema({
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true, maxlength: 1000 }
}, { timestamps: true })

export default mongoose.model('Comment', commentSchema)
`,
  'server/src/middleware/auth.js': `import jwt from 'jsonwebtoken'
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
`,
  'server/src/middleware/errorHandler.js': `export function notFound (req, res, next) {
  res.status(404)
  next(new Error('Not Found - ' + req.originalUrl))
}

export function errorHandler (err, req, res, next) { // eslint-disable-line no-unused-vars
  const status = res.statusCode !== 200 ? res.statusCode : 500
  res.status(status).json({
    message: err.message || 'Server error',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  })
}
`,
  'server/src/middleware/upload.js': `import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const storage = multer.diskStorage({
  destination (req, file, cb) { cb(null, path.join(__dirname, '../../uploads')) },
  filename (req, file, cb) { cb(null, Date.now() + '-' + file.originalname) }
})

function fileFilter (req, file, cb) {
  if (file.mimetype && file.mimetype.startsWith('image/')) cb(null, true)
  else cb(new Error('Only image files allowed'))
}

export const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } })
`,
  'server/src/utils/generateToken.js': `import jwt from 'jsonwebtoken'
export function generateToken (userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' })
}
`,
  'server/src/routes/auth.routes.js': `import { Router } from 'express'
import { body } from 'express-validator'
import { register, login, me } from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.post('/register', [
  body('username').isLength({ min: 3 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 })
], register)

router.post('/login', login)
router.get('/me', protect, me)

export default router
`,
  'server/src/routes/user.routes.js': `import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { getProfile, updateProfile, follow, unfollow, searchUsers } from '../controllers/user.controller.js'
import { upload } from '../middleware/upload.js'

const router = Router()

router.get('/search', protect, searchUsers)
router.get('/:username', protect, getProfile)
router.put('/', protect, upload.single('avatar'), updateProfile)
router.post('/:username/follow', protect, follow)
router.post('/:username/unfollow', protect, unfollow)

export default router
`,
  'server/src/routes/post.routes.js': `import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import { createPost, getFeed, toggleLike, getUserPosts, getPost } from '../controllers/post.controller.js'

const router = Router()

router.get('/feed', protect, getFeed)
router.get('/u/:username', protect, getUserPosts)
router.get('/:id', protect, getPost)
router.post('/', protect, upload.single('image'), createPost)
router.post('/:id/like', protect, toggleLike)

export default router
`,
  'server/src/routes/comment.routes.js': `import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { addComment, getComments } from '../controllers/comment.controller.js'

const router = Router()

router.get('/:postId', protect, getComments)
router.post('/:postId', protect, addComment)

export default router
`,
  'server/src/controllers/auth.controller.js': `import { validationResult } from 'express-validator'
import User from '../models/User.js'
import { generateToken } from '../utils/generateToken.js'

export async function register (req, res) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
  const { username, email, password, name } = req.body
  const exists = await User.findOne({ $or: [{ email }, { username }] })
  if (exists) return res.status(400).json({ message: 'User already exists' })
  const user = await User.create({ username, email, password, name })
  const token = generateToken(user._id)
  res.status(201).json({ token, user: { id: user._id, username: user.username, email: user.email, name: user.name, avatarUrl: user.avatarUrl } })
}

export async function login (req, res) {
  const { emailOrUsername, password } = req.body
  const user = await User.findOne({ $or: [{ email: emailOrUsername }, { username: emailOrUsername }] }).select('+password')
  if (!user) return res.status(400).json({ message: 'Invalid credentials' })
  const match = await user.matchPassword(password)
  if (!match) return res.status(400).json({ message: 'Invalid credentials' })
  const token = generateToken(user._id)
  res.json({ token, user: { id: user._id, username: user.username, email: user.email, name: user.name, avatarUrl: user.avatarUrl } })
}

export async function me (req, res) {
  const user = await User.findById(req.user.id).select('-password')
  res.json(user)
}
`,
  'server/src/controllers/user.controller.js': `import User from '../models/User.js'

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

export async function follow (req, res) {
  const targetUsername = req.params.username
  const target = await User.findOne({ username: targetUsername })
  if (!target) return res.status(404).json({ message: 'User not found' })
  if (String(target._id) === String(req.user.id)) return res.status(400).json({ message: 'Cannot follow yourself' })
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { following: target._id } })
  await User.findByIdAndUpdate(target._id, { $addToSet: { followers: req.user.id } })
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
`,
  'server/src/controllers/post.controller.js': `import Post from '../models/Post.js'
import User from '../models/User.js'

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
  const posts = await Post.find({ author: { $in: authors } }).sort({ createdAt: -1 }).populate('author', 'username name avatarUrl').limit(50)
  res.json(posts)
}

export async function getUserPosts (req, res) {
  const user = await User.findOne({ username: req.params.username })
  if (!user) return res.status(404).json({ message: 'User not found' })
  const posts = await Post.find({ author: user._id }).sort({ createdAt: -1 }).populate('author', 'username name avatarUrl')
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
  res.json({ liked: !liked, likesCount: post.likes.length })
}
`,
  'server/src/controllers/comment.controller.js': `import Comment from '../models/Comment.js'
import Post from '../models/Post.js'

export async function addComment (req, res) {
  const post = await Post.findById(req.params.postId)
  if (!post) return res.status(404).json({ message: 'Post not found' })
  const comment = await Comment.create({
    post: post._id,
    author: req.user.id,
    text: req.body.text || ''
  })
  res.status(201).json(comment)
}

export async function getComments (req, res) {
  const comments = await Comment.find({ post: req.params.postId }).sort({ createdAt: -1 }).populate('author', 'username name avatarUrl')
  res.json(comments)
}
`,
  'server/uploads/.gitkeep': ``,

  // Client
  'client/package.json': `{
  "name": "instagram-clone-client",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint ."
  },
  "dependencies": {
    "axios": "^1.7.7",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "eslint": "^8.57.0",
    "postcss": "^8.4.41",
    "tailwindcss": "^3.4.10",
    "vite": "^5.4.1"
  }
}
`,
  'client/index.html': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Instagram Clone</title>
  </head>
  <body class="bg-gray-100">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,
  'client/vite.config.js': `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
})
`,
  'client/tailwind.config.js': `export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}'
  ],
  theme: {
    extend: {}
  },
  plugins: []
}
`,
  'client/postcss.config.js': `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
}
`,
  'client/src/index.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

/* custom base styles */
:root {
  --primary: #0095f6;
}
`,
  'client/src/main.jsx': `import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
`,
  'client/src/App.jsx': `import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth } from './hooks/useAuth.js'
import Feed from './components/Feed.jsx'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import CreatePost from './components/CreatePost.jsx'
import Profile from './components/Profile.jsx'
import Navbar from './components/Navbar.jsx'

function PrivateRoute ({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App () {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<PrivateRoute><Feed /></PrivateRoute>} />
          <Route path="/create" element={<PrivateRoute><CreatePost /></PrivateRoute>} />
          <Route path="/u/:username" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<div className="text-center text-gray-500">404 - Not Found <Link className="text-blue-600" to="/">Go Home</Link></div>} />
        </Routes>
      </div>
    </div>
  )
}
`,
  'client/src/api/axios.js': `import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = 'Bearer ' + token
  return config
})

export default api
`,
  'client/src/api/auth.js': `import api from './axios.js'

export const register = (payload) => api.post('/auth/register', payload).then(r => r.data)
export const login = (payload) => api.post('/auth/login', payload).then(r => r.data)
export const me = () => api.get('/auth/me').then(r => r.data)
`,
  'client/src/api/posts.js': `import api from './axios.js'

export const getFeed = () => api.get('/posts/feed').then(r => r.data)
export const getUserPosts = (username) => api.get('/posts/u/' + username).then(r => r.data)
export const getPost = (id) => api.get('/posts/' + id).then(r => r.data)
export const toggleLike = (id) => api.post('/posts/' + id + '/like').then(r => r.data)
export const createPost = (formData) => api.post('/posts', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
export const getComments = (postId) => api.get('/comments/' + postId).then(r => r.data)
export const addComment = (postId, text) => api.post('/comments/' + postId, { text }).then(r => r.data)
`,
  'client/src/context/AuthContext.jsx': `import { createContext, useEffect, useState } from 'react'
import { me as meApi } from '../api/auth.js'

export const AuthContext = createContext(null)

export function AuthProvider ({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!token)

  useEffect(() => {
    if (!token) return
    meApi().then(setUser).catch(() => {
      setToken(null)
      localStorage.removeItem('token')
    }).finally(() => setLoading(false))
  }, [token])

  const login = (newToken, userData) => {
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
`,
  'client/src/hooks/useAuth.js': `import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext.jsx'
export function useAuth () { return useContext(AuthContext) }
`,
  'client/src/components/Navbar.jsx': `import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function Navbar () {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <nav className="bg-white border-b">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold">InstaClone</Link>
        <div className="flex items-center gap-4">
          {token ? (
            <>
              <Link to="/create" className="text-sm bg-blue-600 text-white px-3 py-1 rounded">Create</Link>
              <Link to={user ? '/u/' + user.username : '/'} className="text-sm">{user ? '@' + user.username : ''}</Link>
              <button onClick={() => { logout(); navigate('/login') }} className="text-sm text-red-600">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm">Login</Link>
              <Link to="/register" className="text-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
`,
  'client/src/components/PostCard.jsx': `import { useState } from 'react'
import { toggleLike, addComment } from '../api/posts.js'
import { Link } from 'react-router-dom'

export default function PostCard ({ post, onChange }) {
  const [comment, setComment] = useState('')
  const liked = post.likes && post.likes.includes(post.currentUserId)
  const likesCount = post.likes ? post.likes.length : 0

  return (
    <div className="bg-white border rounded mb-6">
      <div className="flex items-center gap-2 p-3">
        <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
          {post.author.avatarUrl ? <img src={post.author.avatarUrl} alt="avatar" /> : null}
        </div>
        <Link to={'/u/' + post.author.username} className="font-semibold">{post.author.username}</Link>
      </div>
      <img src={post.imageUrl} alt="post" className="w-full max-h-[600px] object-cover bg-gray-50" />
      <div className="p-3">
        <button onClick={async () => { const r = await toggleLike(post._id); onChange && onChange({ ...post, likesCount: r.likesCount }) }} className="text-sm mr-3">{liked ? '♥' : '♡'} Like</button>
        <span className="text-sm text-gray-600">{likesCount} likes</span>
        {post.caption ? <div className="mt-2 text-sm"><span className="font-semibold mr-2">{post.author.username}</span>{post.caption}</div> : null}
        <form className="mt-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!comment) return; await addComment(post._id, comment); setComment('') }}>
          <input value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment..." className="flex-1 border rounded px-3 py-2 text-sm" />
          <button className="text-sm text-blue-600">Post</button>
        </form>
      </div>
    </div>
  )
}
`,
  'client/src/components/Feed.jsx': `import { useEffect, useState } from 'react'
import { getFeed } from '../api/posts.js'
import PostCard from './PostCard.jsx'

export default function Feed () {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getFeed().then((data) => setPosts(data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center text-gray-500">Loading feed...</div>

  return (
    <div>
      {posts.length === 0 ? <div className="text-center text-gray-500">No posts yet</div> : null}
      {posts.map(p => (
        <PostCard key={p._id} post={p} onChange={(np) => setPosts(posts.map(x => x._id === np._id ? np : x))} />
      ))}
    </div>
  )
}
`,
  'client/src/components/CreatePost.jsx': `import { useState } from 'react'
import { createPost } from '../api/posts.js'
import { useNavigate } from 'react-router-dom'

export default function CreatePost () {
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function submit (e) {
    e.preventDefault()
    if (!file) return
    setSubmitting(true)
    const form = new FormData()
    form.append('image', file)
    form.append('caption', caption)
    try {
      await createPost(form)
      navigate('/')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} className="bg-white border rounded p-4">
      <h2 className="text-lg font-semibold mb-3">Create Post</h2>
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="mb-3" />
      <textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Write a caption..." className="w-full border rounded p-2 mb-3 text-sm" />
      <button disabled={submitting} className="bg-blue-600 text-white px-4 py-2 rounded">{submitting ? 'Posting...' : 'Post'}</button>
    </form>
  )
}
`,
  'client/src/components/Login.jsx': `import { useState } from 'react'
import { login as loginApi } from '../api/auth.js'
import { useAuth } from '../hooks/useAuth.js'
import { Link, useNavigate } from 'react-router-dom'

export default function Login () {
  const { login } = useAuth()
  const [form, setForm] = useState({ emailOrUsername: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit (e) {
    e.preventDefault()
    setError('')
    try {
      const res = await loginApi(form)
      login(res.token, res.user)
      navigate('/')
    } catch (e) {
      setError('Invalid credentials')
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-10 bg-white border rounded p-6">
      <h1 className="text-2xl font-bold text-center mb-4">Login</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full border rounded px-3 py-2" placeholder="Email or username" value={form.emailOrUsername} onChange={e => setForm({ ...form, emailOrUsername: e.target.value })} />
        <input type="password" className="w-full border rounded px-3 py-2" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        {error ? <div className="text-red-600 text-sm">{error}</div> : null}
        <button className="w-full bg-blue-600 text-white py-2 rounded">Login</button>
      </form>
      <div className="text-sm text-center mt-3">Don't have an account? <Link to="/register" className="text-blue-600">Register</Link></div>
    </div>
  )
}
`,
  'client/src/components/Register.jsx': `import { useState } from 'react'
import { register as registerApi } from '../api/auth.js'
import { useAuth } from '../hooks/useAuth.js'
import { Link, useNavigate } from 'react-router-dom'

export default function Register () {
  const { login } = useAuth()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit (e) {
    e.preventDefault()
    setError('')
    try {
      const res = await registerApi(form)
      login(res.token, res.user)
      navigate('/')
    } catch (e) {
      setError('Registration failed')
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-10 bg-white border rounded p-6">
      <h1 className="text-2xl font-bold text-center mb-4">Register</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full border rounded px-3 py-2" placeholder="Username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
        <input className="w-full border rounded px-3 py-2" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <input type="password" className="w-full border rounded px-3 py-2" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        {error ? <div className="text-red-600 text-sm">{error}</div> : null}
        <button className="w-full bg-blue-600 text-white py-2 rounded">Create Account</button>
      </form>
      <div className="text-sm text-center mt-3">Already have an account? <Link to="/login" className="text-blue-600">Login</Link></div>
    </div>
  )
}
`,
  'client/src/components/Profile.jsx': `import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getUserPosts } from '../api/posts.js'
import api from '../api/axios.js'

export default function Profile () {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])

  useEffect(() => {
    api.get('/users/' + username).then(r => setProfile(r.data))
    getUserPosts(username).then(setPosts)
  }, [username])

  if (!profile) return <div className="text-center text-gray-500">Loading...</div>

  return (
    <div>
      <div className="bg-white border rounded p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden">
            {profile.avatarUrl ? <img src={profile.avatarUrl} alt="avatar" /> : null}
          </div>
          <div>
            <div className="text-xl font-semibold">{profile.username}</div>
            <div className="text-sm text-gray-600">{profile.name || ''}</div>
            <div className="text-sm">{profile.bio || ''}</div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {posts.map(p => (
          <img key={p._id} src={p.imageUrl} className="w-full aspect-square object-cover" />
        ))}
      </div>
    </div>
  )
}
`
}

// Write all files
const root = process.cwd()
Object.entries(files).forEach(([rel, content]) => {
  write(path.join(root, rel), content)
})

console.log('\nScaffold complete.')
