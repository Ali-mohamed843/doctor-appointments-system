import { ACTIVE_STATUSES, Appointment, APPOINTMENT_STATUSES } from '../models/appointment.model.js'
import { Doctor } from '../models/doctor.model.js'
import { User } from '../models/user.model.js'
import { AppError, notFound } from '../utils/app-error.js'
import { presentAppointment, presentAppointments } from '../utils/appointment-views.js'
import { daysBetween, hoursUntil, today } from '../utils/dates.js'
import { sendAppointmentEmail } from '../utils/email.js'
import { sendData } from '../utils/response.js'
import { addMinutes } from '../utils/schedule.js'
import { bookedVisits, daySlots, overlaps } from '../utils/scheduling.js'
import { getSettings } from '../utils/settings.js'
import { isDate, isId, queryValue, text, TIME } from '../utils/validation.js'

const MAX_LIST = 500
const SLOT_TAKEN = 'That slot was just booked by someone else. Please pick another time.'
const PATIENT_CLASH = 'You already have another appointment at that time.'
const STATUS_FLOW = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
}

function ownerFilter(user) {
  if (user.role === 'patient') return { patient: user._id }
  if (user.role === 'doctor') return { doctor: user._id }
  return {}
}

async function findOwned(id, field, user) {
  if (!isId(id)) throw notFound('Appointment')
  const appointment = await Appointment.findOne({ _id: id, [field]: user._id })
  if (!appointment) throw notFound('Appointment')
  return appointment
}

async function ensureBookable({ patient, doctorId, date, startTime, ignoreId, settings }) {
  if (!isId(doctorId)) throw new AppError(404, 'This doctor is not available for booking.')
  const hasTime = isDate(date) && typeof startTime === 'string' && TIME.test(startTime)
  const [rules, doctor, profile, visitsOn, ownVisits] = await Promise.all([
    settings ?? getSettings(),
    User.exists({ _id: doctorId, role: 'doctor', status: 'active' }),
    Doctor.findOne({ user: doctorId }).select('availability').lean(),
    hasTime &&
      bookedVisits({
        doctorIds: [doctorId],
        from: date,
        to: date,
        ignore: ignoreId && { _id: ignoreId },
      }),
    hasTime &&
      Appointment.find({
        patient: patient._id,
        date,
        active: true,
        ...(ignoreId && { _id: { $ne: ignoreId } }),
      })
        .select('startTime endTime')
        .lean(),
  ])
  if (!doctor || !profile) throw new AppError(404, 'This doctor is not available for booking.')
  if (!hasTime) throw new AppError(400, 'Pick a date and time.')
  if (date < today()) throw new AppError(400, 'You cannot book a time in the past.')
  if (daysBetween(today(), date) > rules.bookingWindowDays) {
    throw new AppError(400, `You can book up to ${rules.bookingWindowDays} days ahead.`)
  }
  const day = daySlots(profile.availability, date, visitsOn(doctorId, date))
  const slot = day.slots.find((item) => item.time === startTime)
  if (day.off || !slot) throw new AppError(400, 'That time is outside the doctor’s working hours.')
  if (!slot.available) throw new AppError(409, SLOT_TAKEN)
  const endTime = addMinutes(startTime, profile.availability.slotMinutes)
  if (overlaps(ownVisits, startTime, endTime)) throw new AppError(409, PATIENT_CLASH)
  return { endTime, settings: rules }
}

function ensureChangeable(appointment, settings) {
  if (!ACTIVE_STATUSES.includes(appointment.status)) {
    throw new AppError(409, 'Only pending or confirmed appointments can be changed.')
  }
  if (hoursUntil(appointment.date, appointment.startTime) < settings.cancellationWindowHours) {
    throw new AppError(
      409,
      `Changes are allowed up to ${settings.cancellationWindowHours} hours before the visit.`,
    )
  }
}

function findOverlap({ _id, doctor, patient, date, startTime, endTime }) {
  return Appointment.findOne({
    _id: { $ne: _id },
    $or: [{ doctor }, { patient }],
    date,
    active: true,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  })
    .select('patient')
    .lean()
}

async function saveBooking(appointment, undo) {
  try {
    await appointment.save()
  } catch (error) {
    if (error?.code !== 11000) throw error
    throw new AppError(409, error.keyPattern?.patient ? PATIENT_CLASH : SLOT_TAKEN)
  }
  const clash = await findOverlap(appointment)
  if (!clash) return
  await undo()
  throw new AppError(409, clash.patient.equals(appointment.patient) ? PATIENT_CLASH : SLOT_TAKEN)
}

export async function listAppointments(req, res, next) {
  try {
    const conditions = [ownerFilter(req.user)]
    const scope = queryValue(req.query.scope)
    const status = queryValue(req.query.status)
    const date = queryValue(req.query.date)
    const now = today()
    if (scope === 'upcoming') conditions.push({ date: { $gte: now }, status: { $in: ACTIVE_STATUSES } })
    if (scope === 'past')
      conditions.push({ $or: [{ date: { $lt: now } }, { status: { $nin: ACTIVE_STATUSES } }] })
    if (APPOINTMENT_STATUSES.includes(status)) conditions.push({ status })
    if (isDate(date)) conditions.push({ date })
    const direction = scope === 'past' ? -1 : 1
    const limit = Math.min(Math.max(Number(req.query.limit) || MAX_LIST, 1), MAX_LIST)
    const appointments = await Appointment.find({ $and: conditions })
      .sort({ date: direction, startTime: direction })
      .limit(limit)
    sendData(res, await presentAppointments(appointments))
  } catch (error) {
    next(error)
  }
}

export async function createAppointment(req, res, next) {
  try {
    const body = req.body ?? {}
    const { endTime, settings } = await ensureBookable({
      patient: req.user,
      doctorId: body.doctorId,
      date: body.date,
      startTime: body.startTime,
    })
    const appointment = new Appointment({
      doctor: body.doctorId,
      patient: req.user._id,
      date: body.date,
      startTime: body.startTime,
      endTime,
      reason: text(body.reason, 500),
    })
    await saveBooking(appointment, () => appointment.deleteOne())
    const view = await presentAppointment(appointment)
    await sendAppointmentEmail('booked', view, settings.cancellationWindowHours)
    sendData(res, view, 201)
  } catch (error) {
    next(error)
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const appointment = await findOwned(req.params.id, 'patient', req.user)
    ensureChangeable(appointment, await getSettings())
    appointment.set({ status: 'cancelled', cancelledBy: 'patient' })
    await appointment.save()
    sendData(res, await presentAppointment(appointment))
  } catch (error) {
    next(error)
  }
}

export async function rescheduleAppointment(req, res, next) {
  try {
    const body = req.body ?? {}
    const appointment = await findOwned(req.params.id, 'patient', req.user)
    const settings = await getSettings()
    ensureChangeable(appointment, settings)
    const { endTime } = await ensureBookable({
      patient: req.user,
      doctorId: String(appointment.doctor),
      date: body.date,
      startTime: body.startTime,
      ignoreId: appointment._id,
      settings,
    })
    const { date, startTime, endTime: previousEnd, status } = appointment
    appointment.set({ date: body.date, startTime: body.startTime, endTime, status: 'pending' })
    await saveBooking(appointment, () =>
      appointment.set({ date, startTime, endTime: previousEnd, status }).save(),
    )
    const view = await presentAppointment(appointment)
    await sendAppointmentEmail('rescheduled', view, settings.cancellationWindowHours)
    sendData(res, view)
  } catch (error) {
    next(error)
  }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const appointment = await findOwned(req.params.id, 'doctor', req.user)
    const { status, note } = req.body ?? {}
    if (!STATUS_FLOW[appointment.status]?.includes(status)) {
      throw new AppError(
        409,
        `A ${appointment.status} appointment cannot be marked ${text(status, 20) || 'that way'}.`,
      )
    }
    if (status === 'completed' && appointment.date > today()) {
      throw new AppError(409, 'You can only complete a visit on or after its date.')
    }
    appointment.status = status
    if (status === 'cancelled') appointment.cancelledBy = 'doctor'
    if (typeof note === 'string') appointment.doctorNote = text(note, 500)
    await appointment.save()
    const view = await presentAppointment(appointment)
    const { cancellationWindowHours } = await getSettings()
    if (status === 'confirmed') await sendAppointmentEmail('confirmed', view, cancellationWindowHours)
    if (status === 'cancelled') await sendAppointmentEmail('declined', view, cancellationWindowHours)
    sendData(res, view)
  } catch (error) {
    next(error)
  }
}

export async function updateAppointmentNote(req, res, next) {
  try {
    const appointment = await findOwned(req.params.id, 'doctor', req.user)
    appointment.doctorNote = text(req.body?.note, 500)
    await appointment.save()
    sendData(res, await presentAppointment(appointment))
  } catch (error) {
    next(error)
  }
}
