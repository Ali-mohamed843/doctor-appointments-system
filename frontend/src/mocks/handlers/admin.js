import { http } from 'msw'
import { addDays, today, toISODate } from '@/lib/dates'
import { db, nextId, persist } from '../db'
import { API, authenticate, fail, findOr404, isEmail, ok, readBody, route, validate } from '../http'
import { sendEmail } from '../mail'
import { paginate } from '../paginate'
import { doctorAccount, publicUser, specialtyOf } from '../views'
import { sendPasswordSetup } from './auth'

function adminRow(user) {
  const base = publicUser(user)
  if (user.role === 'doctor') return { ...base, detail: specialtyOf(user.id)?.name ?? 'No specialty' }
  if (user.role === 'patient') {
    const upcoming = db.appointments.filter(
      (item) =>
        item.patientId === user.id && item.date >= today() && ['pending', 'confirmed'].includes(item.status),
    ).length
    return { ...base, detail: `${upcoming} upcoming` }
  }
  return { ...base, detail: 'Full access' }
}

function readDoctorProfile(body) {
  validate({
    firstName: body.firstName?.trim() ? null : 'First name is required',
    lastName: body.lastName?.trim() ? null : 'Last name is required',
    specialtyId: db.specialties.some((item) => item.id === body.specialtyId) ? null : 'Choose a specialty',
    fee: Number(body.fee) >= 0 ? null : 'Fee cannot be negative',
    experienceYears: Number(body.experienceYears) >= 0 ? null : 'Years cannot be negative',
  })
  return {
    specialtyId: body.specialtyId,
    licenseNumber: body.licenseNumber?.trim() ?? '',
    bio: body.bio?.trim() ?? '',
    experienceYears: Number(body.experienceYears),
    fee: Number(body.fee),
    clinicName: body.clinicName?.trim() ?? '',
    location: body.location?.trim() ?? '',
  }
}

function weekAhead() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = toISODate(addDays(new Date(), index))
    const count = (status) =>
      db.appointments.filter((item) => item.date === date && item.status === status).length
    return { date, pending: count('pending'), confirmed: count('confirmed') }
  })
}

export const adminHandlers = [
  http.get(
    `${API}/admin/stats`,
    route(({ request }) => {
      authenticate(request, ['admin'])
      const month = today().slice(0, 7)
      const monthly = db.appointments.filter((item) => item.date.startsWith(month))
      const byStatus = Object.fromEntries(
        ['pending', 'confirmed', 'completed', 'cancelled'].map((status) => [
          status,
          monthly.filter((item) => item.status === status).length,
        ]),
      )
      return ok({
        patients: db.users.filter((user) => user.role === 'patient').length,
        doctors: db.users.filter((user) => user.role === 'doctor' && user.status !== 'pending').length,
        pendingApprovals: db.users.filter((user) => user.role === 'doctor' && user.status === 'pending')
          .length,
        month,
        monthAppointments: monthly.length,
        byStatus,
        week: weekAhead(),
      })
    }),
  ),

  http.get(
    `${API}/admin/users`,
    route(({ request }) => {
      authenticate(request, ['admin'])
      const params = new URL(request.url).searchParams
      const role = params.get('role')
      const status = params.get('status')
      const query = params.get('q')?.trim().toLowerCase() ?? ''
      const users = db.users
        .filter((user) => user.role !== 'admin')
        .filter((user) => !role || user.role === role)
        .filter((user) => !status || user.status === status)
        .filter((user) => `${user.firstName} ${user.lastName} ${user.email}`.toLowerCase().includes(query))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      const { items, ...paging } = paginate(users, params)
      return ok({ items: items.map(adminRow), ...paging })
    }),
  ),

  http.patch(
    `${API}/admin/users/:id/status`,
    route(async ({ request, params }) => {
      authenticate(request, ['admin'])
      const user = findOr404(db.users, params.id, 'User')
      if (user.role === 'admin') return fail(403, 'Admin accounts cannot be changed here.')
      const { status } = await readBody(request)
      if (!['active', 'blocked'].includes(status)) return fail(400, 'Status must be active or blocked.')
      const wasPending = user.status === 'pending'
      user.status = status
      if (status === 'blocked' && db.session === user.id) db.session = null
      if (wasPending && status === 'active' && user.role === 'doctor') {
        sendEmail(user.email, 'Your CareSlot profile is live', 'approved', { name: user.firstName })
      }
      persist()
      return ok(adminRow(user))
    }),
  ),

  http.delete(
    `${API}/admin/users/:id`,
    route(({ request, params }) => {
      authenticate(request, ['admin'])
      const user = findOr404(db.users, params.id, 'User')
      if (user.role === 'admin') return fail(403, 'Admin accounts cannot be deleted.')
      const hasActive = db.appointments.some(
        (item) =>
          (item.doctorId === user.id || item.patientId === user.id) &&
          item.date >= today() &&
          ['pending', 'confirmed'].includes(item.status),
      )
      if (hasActive) return fail(409, 'This user has upcoming appointments. Block the account instead.')
      db.users = db.users.filter((item) => item.id !== user.id)
      delete db.doctorProfiles[user.id]
      delete db.patientProfiles[user.id]
      delete db.availability[user.id]
      persist()
      return ok({ id: user.id })
    }),
  ),

  http.get(
    `${API}/admin/doctors/:id`,
    route(({ request, params }) => {
      authenticate(request, ['admin'])
      const user = db.users.find((item) => item.id === params.id && item.role === 'doctor')
      if (!user) return fail(404, 'Doctor not found.')
      return ok(doctorAccount(user))
    }),
  ),

  http.post(
    `${API}/admin/doctors`,
    route(async ({ request }) => {
      authenticate(request, ['admin'])
      const body = await readBody(request)
      const email = body.email?.trim().toLowerCase()
      validate({ email: isEmail(email) ? null : 'Enter a valid email' })
      const profile = readDoctorProfile(body)
      if (db.users.some((user) => user.email === email)) {
        return fail(409, 'An account with this email already exists.', {
          errors: { email: 'Already registered' },
        })
      }
      const user = {
        id: nextId('u'),
        role: 'doctor',
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        email,
        password: null,
        status: 'active',
        emailVerified: false,
        phone: body.phone ?? '',
        createdAt: new Date().toISOString(),
      }
      db.users.push(user)
      db.doctorProfiles[user.id] = { ...profile, rating: null }
      db.availability[user.id] = {
        slotMinutes: db.settings.defaultSlotMinutes,
        weekly: [0, 1, 2, 3, 4, 5, 6].map((day) => ({
          day,
          enabled: false,
          ranges: [{ start: '09:00', end: '13:00' }],
        })),
        timeOff: [],
      }
      sendPasswordSetup(user, 'You have been added to CareSlot')
      persist()
      return ok(adminRow(user), 201)
    }),
  ),

  http.patch(
    `${API}/admin/doctors/:id`,
    route(async ({ request, params }) => {
      authenticate(request, ['admin'])
      const user = db.users.find((item) => item.id === params.id && item.role === 'doctor')
      if (!user) return fail(404, 'Doctor not found.')
      const body = await readBody(request)
      const profile = readDoctorProfile(body)
      Object.assign(user, {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        phone: body.phone ?? '',
      })
      Object.assign(db.doctorProfiles[user.id], profile)
      persist()
      return ok(adminRow(user))
    }),
  ),

  http.put(
    `${API}/admin/settings`,
    route(async ({ request }) => {
      authenticate(request, ['admin'])
      const body = await readBody(request)
      const window = Number(body.cancellationWindowHours)
      const horizon = Number(body.bookingWindowDays)
      const slot = Number(body.defaultSlotMinutes)
      validate({
        cancellationWindowHours: window >= 0 && window <= 168 ? null : 'Use 0 to 168 hours',
        bookingWindowDays: horizon >= 1 && horizon <= 180 ? null : 'Use 1 to 180 days',
        defaultSlotMinutes: [15, 30, 45, 60].includes(slot) ? null : 'Choose 15, 30, 45 or 60',
      })
      db.settings = { cancellationWindowHours: window, bookingWindowDays: horizon, defaultSlotMinutes: slot }
      persist()
      return ok(db.settings)
    }),
  ),
]
