import mongoose from 'mongoose'

export const TOKEN_KINDS = ['verify', 'reset']

const tokenSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  kind: { type: String, enum: TOKEN_KINDS, required: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
})

tokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export const Token = mongoose.model('Token', tokenSchema)
