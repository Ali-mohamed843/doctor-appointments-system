import mongoose from 'mongoose'
import { SLOT_LENGTHS } from '../utils/schedule.js'

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true, immutable: true },
    cancellationWindowHours: { type: Number, min: 0, max: 168, default: 24 },
    bookingWindowDays: { type: Number, min: 1, max: 180, default: 30 },
    defaultSlotMinutes: { type: Number, enum: SLOT_LENGTHS, default: 30 },
  },
  { timestamps: true },
)

export const Setting = mongoose.model('Setting', settingSchema)
