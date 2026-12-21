import mongoose from 'mongoose'
import { toJSON } from '../utils/json.js'

const patientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    dateOfBirth: {
      type: String,
      default: '',
      validate: {
        validator: (value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value),
        message: 'Use a valid date',
      },
    },
    gender: { type: String, enum: ['', 'female', 'male'], default: '' },
  },
  { timestamps: true, toJSON },
)

export const Patient = mongoose.model('Patient', patientSchema)
