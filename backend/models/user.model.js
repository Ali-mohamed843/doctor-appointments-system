import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { toJSON } from '../utils/json.js'
import { EMAIL } from '../utils/validation.js'

export const ROLES = ['patient', 'doctor', 'admin']
export const USER_STATUSES = ['active', 'pending', 'blocked']

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ROLES, required: true },
    firstName: { type: String, required: [true, 'First name is required'], trim: true, maxlength: 60 },
    lastName: { type: String, required: [true, 'Last name is required'], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
      match: [EMAIL, 'Enter a valid email'],
    },
    password: { type: String, select: false, default: null },
    status: { type: String, enum: USER_STATUSES, default: 'active' },
    emailVerified: { type: Boolean, default: false },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    tokenVersion: { type: Number, default: 0, select: false },
  },
  { timestamps: true, toJSON },
)

userSchema.index({ role: 1, status: 1 })
userSchema.index({ createdAt: -1, _id: -1 })

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password') || !this.password) return
  this.password = await bcrypt.hash(this.password, 12)
})

const TIMING_GUARD_HASH = '$2b$12$DCpSM1RpipuwZLkMPkhV1O4uzZ47bUHH46QmzohP3hbEkJFOmZ8l.'

export async function burnPasswordCheck() {
  await bcrypt.compare('careslot-timing-guard-miss', TIMING_GUARD_HASH)
  return false
}

userSchema.methods.matchesPassword = function matchesPassword(candidate) {
  if (!this.password || typeof candidate !== 'string') return burnPasswordCheck()
  return bcrypt.compare(candidate, this.password)
}

export const User = mongoose.model('User', userSchema)
