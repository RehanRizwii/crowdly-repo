import mongoose from 'mongoose'

const storySchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  mediaUrl: { type: String, required: true },
  mediaType: { type: String, enum: ['image', 'video'], required: true },
  text: { type: String, trim: true },
  font: { type: String, trim: true },
  expiresAt: { type: Date, required: true, index: true },
  isArchived: { type: Boolean, default: false, index: true }
}, { timestamps: true })

// TTL index (Mongo will automatically delete after expiresAt)
storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.model('Story', storySchema)
