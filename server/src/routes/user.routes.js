import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { getProfile, updateProfile, follow, unfollow, searchUsers, updatePrivacy, changePassword } from '../controllers/user.controller.js'
import { upload } from '../middleware/upload.js'

const router = Router()

router.get('/search', protect, searchUsers)
router.get('/:username', protect, getProfile)
router.put('/', protect, upload.single('avatar'), updateProfile)
router.put('/privacy', protect, updatePrivacy)
router.put('/password', protect, changePassword)
router.post('/:username/follow', protect, follow)
router.post('/:username/unfollow', protect, unfollow)

export default router
