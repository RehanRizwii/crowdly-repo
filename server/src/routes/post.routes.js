import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import { createPost, getFeed, toggleLike, getUserPosts, getPost, archivePost, unarchivePost, getMyArchivedPosts, deletePost } from '../controllers/post.controller.js'

const router = Router()

router.get('/feed', protect, getFeed)
router.get('/u/:username', protect, getUserPosts)
router.get('/:id', protect, getPost)
router.post('/', protect, upload.single('image'), createPost)
router.post('/:id/like', protect, toggleLike)
router.delete('/:id', protect, deletePost)
router.post('/:id/archive', protect, archivePost)
router.post('/:id/unarchive', protect, unarchivePost)
router.get('/me/archived', protect, getMyArchivedPosts)

export default router
