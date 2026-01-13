import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import postRoutes from './routes/post.routes.js'
import commentRoutes from './routes/comment.routes.js'
import storyRoutes from './routes/story.routes.js'
import messageRoutes from './routes/message.routes.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import { registerNotifications } from './realtime/notifications.js'

dotenv.config({ override: true })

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
app.use('/api/stories', storyRoutes)
app.use('/api/messages', messageRoutes)

// Notifications (REST + SSE)
registerNotifications(app)

app.use(notFound)
app.use(errorHandler)

export default app
