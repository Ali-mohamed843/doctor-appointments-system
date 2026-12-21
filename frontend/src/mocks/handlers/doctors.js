import { http } from 'msw'
import { addDays, parseISODate, toISODate, today } from '@/lib/dates'
import { SLOT_LENGTHS, countSlots, findRangeProblem } from '@/lib/schedule'
import { db, nextId, persist } from '../db'
import { API, authenticate, fail, ok, readBody, route, validate } from '../http'
import { isOnTimeOff, scheduleWindow } from '../scheduling'
import { doctorAccount, doctorCard } from '../views'

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

function listedDoctors() {
  return db.users.filter((user) => user.role === 'doctor' && user.status === 'active')
}

function validateAvailability(body) {
  if (!SLOT_LENGTHS.includes(body.slotMinutes)) throw fail(400, 'Choose a visit length.')
  if (!Array.isArray(body.weekly) || body.weekly.length !== 7) throw fail(400, 'Send all seven days.')
  for (const day of body.weekly) {
    if (!day.ranges.length && day.enabled) throw fail(400, 'Add hours to every available day.')
    if (day.ranges.some((item) => !TIME.test(item.start) || !TIME.test(item.end))) {
      throw fail(400, 'Use HH:MM times.')
    }
    const problem = findRangeProblem(day.ranges)
    if (problem) throw fail(400, problem)
  }
  for (const period of body.timeOff ?? []) {
    if (!period.label?.trim() || !period.from || !period.to || period.to < period.from) {
      throw fail(400, 'Each time off needs a name and a valid date range.')
    }
  }
}

export const doctorHandlers = [
  http.get(
    `${API}/doctors`,
    route(({ request }) => {
      authenticate(request)
      const url = new URL(request.url)
      const specialty = url.searchParams.get('specialty')
      const query = url.searchParams.get('q')?.trim().toLowerCase() ?? ''
      const doctors = listedDoctors()
        .map(doctorCard)
        .filter((doctor) => !specialty || doctor.specialty?.id === specialty)
        .filter((doctor) => `${doctor.firstName} ${doctor.lastName}`.toLowerCase().includes(query))
        .sort((a, b) => {
          const left = a.nextAvailable ? `${a.nextAvailable.date} ${a.nextAvailable.time}` : '~'
          const right = b.nextAvailable ? `${b.nextAvailable.date} ${b.nextAvailable.time}` : '~'
          return left.localeCompare(right)
        })
      return ok(doctors)
    }),
  ),

  http.get(
    `${API}/doctors/me`,
    route(({ request }) => ok(doctorAccount(authenticate(request, ['doctor'])))),
  ),

  http.patch(
    `${API}/doctors/me`,
    route(async ({ request }) => {
      const user = authenticate(request, ['doctor'])
      const body = await readBody(request)
      validate({
        firstName: body.firstName?.trim() ? null : 'First name is required',
        lastName: body.lastName?.trim() ? null : 'Last name is required',
        specialtyId: db.specialties.some((item) => item.id === body.specialtyId)
          ? null
          : 'Choose a specialty',
        fee: Number(body.fee) >= 0 ? null : 'Fee cannot be negative',
        experienceYears: Number(body.experienceYears) >= 0 ? null : 'Years cannot be negative',
      })
      Object.assign(user, {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        phone: body.phone ?? '',
      })
      Object.assign(db.doctorProfiles[user.id], {
        specialtyId: body.specialtyId,
        bio: body.bio ?? '',
        experienceYears: Number(body.experienceYears),
        fee: Number(body.fee),
        clinicName: body.clinicName ?? '',
        location: body.location ?? '',
      })
      persist()
      return ok(doctorAccount(user))
    }),
  ),

  http.get(
    `${API}/doctors/me/availability`,
    route(({ request }) => {
      const user = authenticate(request, ['doctor'])
      return ok(db.availability[user.id])
    }),
  ),

  http.put(
    `${API}/doctors/me/availability`,
    route(async ({ request }) => {
      const user = authenticate(request, ['doctor'])
      const body = await readBody(request)
      validateAvailability(body)
      db.availability[user.id] = {
        slotMinutes: body.slotMinutes,
        weekly: body.weekly.map((day) => ({ day: day.day, enabled: day.enabled, ranges: day.ranges })),
        timeOff: (body.timeOff ?? []).map((period) => ({ ...period, id: period.id ?? nextId('to') })),
      }
      persist()
      return ok(db.availability[user.id])
    }),
  ),

  http.get(
    `${API}/doctors/me/stats`,
    route(({ request }) => {
      const user = authenticate(request, ['doctor'])
      const mine = db.appointments.filter((item) => item.doctorId === user.id)
      const now = today()
      const availability = db.availability[user.id]
      const week = Array.from({ length: 7 }, (_, offset) => toISODate(addDays(new Date(), offset)))
      const todays = mine
        .filter((item) => item.date === now && ['pending', 'confirmed'].includes(item.status))
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
      const weekDates = new Set(week)
      const weekBooked = mine.filter(
        (item) => weekDates.has(item.date) && ['pending', 'confirmed', 'completed'].includes(item.status),
      ).length
      return ok({
        today: mine.filter((item) => item.date === now && item.status !== 'cancelled').length,
        nextToday: todays[0]?.startTime ?? null,
        pending: mine.filter((item) => item.status === 'pending' && item.date >= now).length,
        weekBooked,
        weekCapacity: week.reduce((total, date) => {
          const weekday = availability.weekly.find((entry) => entry.day === parseISODate(date).getDay())
          if (!weekday?.enabled || isOnTimeOff(availability, date)) return total
          return total + countSlots(weekday.ranges, availability.slotMinutes)
        }, 0),
        completed: mine.filter((item) => item.status === 'completed').length,
      })
    }),
  ),

  http.get(
    `${API}/doctors/:doctorId`,
    route(({ request, params }) => {
      authenticate(request)
      const user = listedDoctors().find((doctor) => doctor.id === params.doctorId)
      if (!user) return fail(404, 'This doctor is not available for booking.')
      return ok(doctorCard(user))
    }),
  ),

  http.get(
    `${API}/doctors/:doctorId/slots`,
    route(({ request, params }) => {
      authenticate(request)
      const user = listedDoctors().find((doctor) => doctor.id === params.doctorId)
      if (!user) return fail(404, 'This doctor is not available for booking.')
      const url = new URL(request.url)
      const from = url.searchParams.get('from') ?? today()
      const days = Math.min(Number(url.searchParams.get('days') ?? 7), 14)
      const ignore = url.searchParams.get('ignore') ?? undefined
      const start = from < today() ? today() : from
      return ok({
        slotMinutes: db.availability[user.id].slotMinutes,
        bookingWindowDays: db.settings.bookingWindowDays,
        days: scheduleWindow(user.id, start, days, ignore),
      })
    }),
  ),
]
