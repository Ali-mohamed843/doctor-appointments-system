import mongoose from 'mongoose'

const rateLimitSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  hits: { type: Number, required: true },
  expiresAt: { type: Date, required: true },
})

rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export const RateLimit = mongoose.model('RateLimit', rateLimitSchema)
