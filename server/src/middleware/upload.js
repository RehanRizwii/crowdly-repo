import multer from 'multer'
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

function mediaFilter (req, file, cb) {
  if (file.mimetype && (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/'))) cb(null, true)
  else cb(new Error('Only image or video files allowed'))
}

export const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } })
export const uploadMedia = multer({ storage, fileFilter: mediaFilter, limits: { fileSize: 50 * 1024 * 1024 } })
