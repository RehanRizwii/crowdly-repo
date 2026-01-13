import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { uploadMedia } from '../middleware/upload.js'
import { createStory, getFeedStories, getUserStories, archiveStory, unarchiveStory, getMyArchivedStories } from '../controllers/story.controller.js'

const router = Router()

router.get('/feed', protect, getFeedStories)
router.get('/u/:username', protect, getUserStories)
router.post('/', protect, uploadMedia.single('media'), createStory)
router.post('/:id/archive', protect, archiveStory)
router.post('/:id/unarchive', protect, unarchiveStory)
router.get('/me/archived', protect, getMyArchivedStories)

export default router
