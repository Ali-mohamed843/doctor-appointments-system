import { http } from 'msw'
import { daysBetween, today } from '@/lib/dates'
import { addMinutes } from '@/lib/schedule'
import { db, nextId, persist } from '../db'
import { API, authenticate, fail, findOr404, ok, readBody, route } from '../http'
import { sendEmail } from '../mail'
import { hasPatientClash, slotsForDate } from '../scheduling'
import { appointmentView } from '../views'

const ACTIVE = ['pending', 'confirmed']

function canSee(user, appointment) {
  return user.role === 'admin' || appointment.patientId === user.id || appointment.doctorId === user.id
}

function ensureBookable(patient, doctorId, date, startTime, ignoreId) {
  const doctor = db.users.find((user) => user.id === doctorId && user.role === 'doctor')
  if (!doctor || doctor.status !== 'active') throw fail(404, 'This doctor is not available for booking.')
  if (!date || !startTime) throw fail(400, 'Pick a date and time.')
  if (date < today()) throw fail(400, 'You cannot book a time in the past.')
  if (daysBetween(today(), date) > db.settings.bookingWindowDays) {
    throw fail(400, `You can book up to ${db.settings.bookingWindowDays} days ahead.`)
  }
  const day = slotsForDate(doctorId, date, ignoreId)
  const slot = day.slots.find((item) => item.time === startTime)
  if (day.off || !slot) throw fail(400, 'That time is outside the doctor’s working hours.')
  if (!slot.available) throw fail(409, 'That slot was just booked by someone else. Please pick another time.')
  if (hasPatientClash(patient.id, date, startTime, ignoreId)) {
    throw fail(409, 'You already have another appointment at that time.')
  }
  return addMinutes(startTime, db.availability[doctorId].slotMinutes)
}

function hoursUntil(appointment) {
  const start = new Date(`${appointment.date}T${appointment.startTime}:00`)
  return (start - Date.now()) / 3600000
}

function ensureChangeable(appointment) {
  if (!ACTIVE.includes(appointment.status))
    throw fail(409, 'Only pending or confirmed appointments can be changed.')
  if (hoursUntil(appointment) < db.settings.cancellationWindowHours) {
    throw fail(
      409,
      `Changes are allowed up to ${db.settings.cancellationWindowHours} hours before the visit.`,
    )
  }
}

function sortAppointments(list, scope) {
  const key = (item) => `${item.date} ${item.startTime}`
  return [...list].sort((a, b) =>
    scope === 'past' ? key(b).localeCompare(key(a)) : key(a).localeCompare(key(b)),
  )
}

function notify(appointment, subject, kind) {
  const view = appointmentView(appointment)
  sendEmail(view.patient.email, subject, kind, view)
}

export const appointmentHandlers = [
  http.get(
    `${API}/appointments`,
    route(({ request }) => {
      const user = authenticate(request)
      const params = new URL(request.url).searchParams
      const scope = params.get('scope')
      const status = params.get('status')
      const date = params.get('date')
      const limit = Number(params.get('limit') ?? 0)
      const now = today()
      let list = db.appointments.filter((item) => canSee(user, item))
      if (scope === 'upcoming') list = list.filter((item) => item.date >= now && ACTIVE.includes(item.status))
      if (scope === 'past') list = list.filter((item) => item.date < now || !ACTIVE.includes(item.status))
      if (status) list = list.filter((item) => item.status === status)
      if (date) list = list.filter((item) => item.date === date)
      const sorted = sortAppointments(list, scope)
      return ok((limit ? sorted.slice(0, limit) : sorted).map(appointmentView))
    }),
  ),

  http.post(
    `${API}/appointments`,
    route(async ({ request }) => {
      const patient = authenticate(request, ['patient'])
      const body = await readBody(request)
      const endTime = ensureBookable(patient, body.doctorId, body.date, body.startTime)
      const appointment = {
        id: nextId('a'),
        doctorId: body.doctorId,
        patientId: patient.id,
        date: body.date,
        startTime: body.startTime,
        endTime,
        status: 'pending',
        reason: body.reason?.trim().slice(0, 500) ?? '',
        doctorNote: '',
        cancelledBy: null,
        createdAt: new Date().toISOString(),
      }
      db.appointments.push(appointment)
      notify(appointment, 'Your appointment is booked', 'booking')
      persist()
      return ok(appointmentView(appointment), 201)
    }),
  ),

  http.patch(
    `${API}/appointments/:id/cancel`,
    route(({ request, params }) => {
      const patient = authenticate(request, ['patient'])
      const appointment = findOr404(db.appointments, params.id, 'Appointment')
      if (appointment.patientId !== patient.id) return fail(404, 'Appointment not found.')
      ensureChangeable(appointment)
      Object.assign(appointment, { status: 'cancelled', cancelledBy: 'patient' })
      persist()
      return ok(appointmentView(appointment))
    }),
  ),

  http.patch(
    `${API}/appointments/:id/reschedule`,
    route(async ({ request, params }) => {
      const patient = authenticate(request, ['patient'])
      const appointment = findOr404(db.appointments, params.id, 'Appointment')
      if (appointment.patientId !== patient.id) return fail(404, 'Appointment not found.')
      ensureChangeable(appointment)
      const body = await readBody(request)
      const endTime = ensureBookable(patient, appointment.doctorId, body.date, body.startTime, appointment.id)
      Object.assign(appointment, { date: body.date, startTime: body.startTime, endTime, status: 'pending' })
      notify(appointment, 'Your appointment was rescheduled', 'booking')
      persist()
      return ok(appointmentView(appointment))
    }),
  ),

  http.patch(
    `${API}/appointments/:id/status`,
    route(async ({ request, params }) => {
      const doctor = authenticate(request, ['doctor'])
      const appointment = findOr404(db.appointments, params.id, 'Appointment')
      if (appointment.doctorId !== doctor.id) return fail(404, 'Appointment not found.')
      const { status, note } = await readBody(request)
      const allowed = {
        pending: ['confirmed', 'cancelled'],
        confirmed: ['completed', 'cancelled'],
      }
      if (!allowed[appointment.status]?.includes(status)) {
        return fail(409, `A ${appointment.status} appointment cannot be marked ${status}.`)
      }
      if (status === 'completed' && appointment.date > today()) {
        return fail(409, 'You can only complete a visit on or after its date.')
      }
      appointment.status = status
      if (status === 'cancelled') appointment.cancelledBy = 'doctor'
      if (typeof note === 'string') appointment.doctorNote = note.trim().slice(0, 500)
      if (status === 'confirmed') notify(appointment, 'Your appointment is confirmed', 'confirmed')
      if (status === 'cancelled') notify(appointment, 'Your appointment request was declined', 'declined')
      persist()
      return ok(appointmentView(appointment))
    }),
  ),

  http.patch(
    `${API}/appointments/:id/note`,
    route(async ({ request, params }) => {
      const doctor = authenticate(request, ['doctor'])
      const appointment = findOr404(db.appointments, params.id, 'Appointment')
      if (appointment.doctorId !== doctor.id) return fail(404, 'Appointment not found.')
      const { note } = await readBody(request)
      appointment.doctorNote = String(note ?? '')
        .trim()
        .slice(0, 500)
      persist()
      return ok(appointmentView(appointment))
    }),
  ),
]
