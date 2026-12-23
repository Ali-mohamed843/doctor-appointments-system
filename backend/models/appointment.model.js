import mongoose from 'mongoose'
import { toJSON } from '../utils/json.js'
import { isDate, TIME } from '../utils/validation.js'

export const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']
export const ACTIVE_STATUSES = ['pending', 'confirmed']

const appointmentSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true, validate: isDate },
    startTime: { type: String, required: true, match: TIME },
    endTime: { type: String, required: true, match: TIME },
    status: { type: String, enum: APPOINTMENT_STATUSES, default: 'pending' },
    reason: { type: String, trim: true, maxlength: 500, default: '' },
    doctorNote: { type: String, trim: true, maxlength: 500, default: '' },
    cancelledBy: { type: String, enum: ['patient', 'doctor', null], default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON },
)

appointmentSchema.pre('validate', function markActive() {
  this.active = ACTIVE_STATUSES.includes(this.status)
})

appointmentSchema.index(
  { doctor: 1, date: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { active: true }, name: 'one_active_booking_per_doctor_slot' },
)
appointmentSchema.index(
  { patient: 1, date: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { active: true }, name: 'one_active_booking_per_patient_slot' },
)
appointmentSchema.index({ doctor: 1, date: 1, status: 1 })
appointmentSchema.index({ patient: 1, date: 1, status: 1 })
appointmentSchema.index({ date: 1, startTime: 1 })

export const Appointment = mongoose.model('Appointment', appointmentSchema)
