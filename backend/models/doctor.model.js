import mongoose from 'mongoose'
import { toJSON } from '../utils/json.js'
import { defaultWeek, SLOT_LENGTHS } from '../utils/schedule.js'
import { isDate, TIME } from '../utils/validation.js'

const rangeSchema = new mongoose.Schema(
  {
    start: { type: String, required: true, match: TIME },
    end: { type: String, required: true, match: TIME },
  },
  { _id: false },
)

const weekdaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 0, max: 6 },
    enabled: { type: Boolean, default: false },
    ranges: { type: [rangeSchema], default: [] },
  },
  { _id: false },
)

const timeOffSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    from: { type: String, required: true, validate: isDate },
    to: { type: String, required: true, validate: isDate },
  },
  { toJSON },
)

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialty: { type: mongoose.Schema.Types.ObjectId, ref: 'Specialty', required: true, index: true },
    licenseNumber: { type: String, trim: true, maxlength: 40, default: '' },
    bio: { type: String, trim: true, maxlength: 1000, default: '' },
    experienceYears: { type: Number, min: 0, max: 70, default: 0 },
    fee: { type: Number, min: 0, max: 100000, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: null },
    clinicName: { type: String, trim: true, maxlength: 80, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    availability: {
      slotMinutes: { type: Number, enum: SLOT_LENGTHS, default: 30 },
      weekly: { type: [weekdaySchema], default: defaultWeek },
      timeOff: { type: [timeOffSchema], default: [] },
    },
  },
  { timestamps: true, toJSON },
)

export const Doctor = mongoose.model('Doctor', doctorSchema)
