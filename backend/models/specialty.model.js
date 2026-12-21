import mongoose from 'mongoose'
import { toJSON } from '../utils/json.js'

const specialtySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: 60,
    },
    description: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { timestamps: true, toJSON },
)

specialtySchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } })

export const Specialty = mongoose.model('Specialty', specialtySchema)
