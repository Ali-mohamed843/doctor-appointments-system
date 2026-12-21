import { http } from 'msw'
import { db, nextId, persist, randomToken } from '../db'
import {
  API,
  authenticate,
  fail,
  isEmail,
  issueAccessToken,
  ok,
  passwordProblem,
  readBody,
  route,
  validate,
} from '../http'
import { sendEmail } from '../mail'
import { publicUser } from '../views'

const TOKEN_HOURS = { verify: 24, reset: 1 }

function issueToken(kind, userId) {
  const token = randomToken()
  db.tokens[token] = { kind, userId, expiresAt: Date.now() + TOKEN_HOURS[kind] * 3600000 }
  return token
}

function consumeToken(kind, token) {
  const entry = db.tokens[token]
  delete db.tokens[token]
  if (!entry || entry.kind !== kind || entry.expiresAt < Date.now()) return null
  return db.users.find((user) => user.id === entry.userId) ?? null
}

export function sendVerification(user) {
  const token = issueToken('verify', user.id)
  sendEmail(user.email, 'Confirm your CareSlot account', 'verify', {
    name: user.firstName,
    role: user.role,
    link: `/verify-email?token=${token}`,
  })
}

export function sendPasswordSetup(user, subject = 'Reset your CareSlot password') {
  const token = issueToken('reset', user.id)
  sendEmail(user.email, subject, 'reset', { name: user.firstName, link: `/reset-password?token=${token}` })
}

function session(user) {
  db.session = user.id
  persist()
  return { accessToken: issueAccessToken(user), user: publicUser(user) }
}

export const authHandlers = [
  http.post(
    `${API}/auth/register`,
    route(async ({ request }) => {
      const body = await readBody(request)
      const email = body.email?.trim().toLowerCase()
      validate({
        role: ['patient', 'doctor'].includes(body.role) ? null : 'Choose patient or doctor',
        firstName: body.firstName?.trim() ? null : 'First name is required',
        lastName: body.lastName?.trim() ? null : 'Last name is required',
        email: isEmail(email) ? null : 'Enter a valid email',
        password: passwordProblem(body.password),
        specialtyId:
          body.role !== 'doctor' || db.specialties.some((item) => item.id === body.specialtyId)
            ? null
            : 'Choose a specialty',
        licenseNumber:
          body.role !== 'doctor' || body.licenseNumber?.trim() ? null : 'License number is required',
      })
      if (db.users.some((user) => user.email === email)) {
        return fail(409, 'An account with this email already exists.', {
          errors: { email: 'This email is already registered' },
        })
      }
      const user = {
        id: nextId('u'),
        role: body.role,
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        email,
        password: body.password,
        status: body.role === 'doctor' ? 'pending' : 'active',
        emailVerified: false,
        phone: '',
        createdAt: new Date().toISOString(),
      }
      db.users.push(user)
      if (user.role === 'doctor') {
        db.doctorProfiles[user.id] = {
          specialtyId: body.specialtyId,
          licenseNumber: body.licenseNumber.trim(),
          bio: '',
          experienceYears: 0,
          fee: 0,
          rating: null,
          clinicName: '',
          location: '',
        }
        db.availability[user.id] = {
          slotMinutes: db.settings.defaultSlotMinutes,
          weekly: [0, 1, 2, 3, 4, 5, 6].map((day) => ({
            day,
            enabled: false,
            ranges: [{ start: '09:00', end: '13:00' }],
          })),
          timeOff: [],
        }
      } else {
        db.patientProfiles[user.id] = { dateOfBirth: '', gender: '' }
      }
      sendVerification(user)
      persist()
      return ok({ message: 'Check your inbox to confirm your email.' }, 201)
    }),
  ),

  http.post(
    `${API}/auth/verify-email`,
    route(async ({ request }) => {
      const { token } = await readBody(request)
      const user = consumeToken('verify', token)
      if (!user) return fail(400, 'This confirmation link is invalid or has expired.')
      user.emailVerified = true
      persist()
      return ok({ message: 'Email confirmed.', role: user.role, status: user.status })
    }),
  ),

  http.post(
    `${API}/auth/resend-verification`,
    route(async ({ request }) => {
      const { email } = await readBody(request)
      const user = db.users.find((candidate) => candidate.email === email?.trim().toLowerCase())
      if (user && !user.emailVerified) {
        sendVerification(user)
        persist()
      }
      return ok({ message: 'If that account needs confirming, a new link is on its way.' })
    }),
  ),

  http.post(
    `${API}/auth/login`,
    route(async ({ request }) => {
      const body = await readBody(request)
      const user = db.users.find((candidate) => candidate.email === body.email?.trim().toLowerCase())
      if (!user || user.password !== body.password) return fail(401, 'Email or password is incorrect.')
      if (!user.emailVerified) {
        return fail(403, 'Confirm your email before logging in.', { code: 'EMAIL_NOT_VERIFIED' })
      }
      if (user.status === 'blocked') {
        return fail(403, 'This account has been blocked. Contact support for help.', {
          code: 'ACCOUNT_BLOCKED',
        })
      }
      return ok(session(user))
    }),
  ),

  http.post(
    `${API}/auth/refresh`,
    route(() => {
      const user = db.users.find((candidate) => candidate.id === db.session)
      if (!user || user.status === 'blocked') return fail(401, 'No active session.')
      return ok(session(user))
    }),
  ),

  http.post(
    `${API}/auth/logout`,
    route(() => {
      db.session = null
      persist()
      return ok({ message: 'Logged out.' })
    }),
  ),

  http.get(
    `${API}/auth/me`,
    route(({ request }) => ok(publicUser(authenticate(request)))),
  ),

  http.patch(
    `${API}/auth/password`,
    route(async ({ request }) => {
      const user = authenticate(request)
      const body = await readBody(request)
      validate({
        currentPassword: body.currentPassword === user.password ? null : 'Current password is incorrect',
        newPassword: passwordProblem(body.newPassword),
      })
      user.password = body.newPassword
      persist()
      return ok({ message: 'Password updated.' })
    }),
  ),

  http.post(
    `${API}/auth/forgot-password`,
    route(async ({ request }) => {
      const { email } = await readBody(request)
      const user = db.users.find((candidate) => candidate.email === email?.trim().toLowerCase())
      if (user) {
        sendPasswordSetup(user)
        persist()
      }
      return ok({ message: 'If an account exists for that email, a reset link is on its way.' })
    }),
  ),

  http.post(
    `${API}/auth/reset-password`,
    route(async ({ request }) => {
      const body = await readBody(request)
      validate({ password: passwordProblem(body.password) })
      const user = consumeToken('reset', body.token)
      if (!user) return fail(400, 'This reset link is invalid or has expired.')
      user.password = body.password
      user.emailVerified = true
      persist()
      return ok({ message: 'Password saved. You can log in now.' })
    }),
  ),
]
