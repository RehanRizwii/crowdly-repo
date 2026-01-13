import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { addComment, getComments } from '../controllers/comment.controller.js'

const router = Router()

router.get('/:postId', protect, getComments)
router.post('/:postId', protect, addComment)

export default router
