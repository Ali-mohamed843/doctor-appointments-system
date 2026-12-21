import { HttpResponse, delay } from 'msw'
import { db } from './db'

export const API = import.meta.env.VITE_API_URL ?? '/api/v1'

const ACCESS_TOKEN_MINUTES = 15

export function ok(data, status = 200) {
  return HttpResponse.json({ success: true, data }, { status })
}

export function fail(status, message, extra = {}) {
  return HttpResponse.json({ success: false, message, ...extra }, { status })
}

export function route(handler) {
  return async (context) => {
    await delay(220)
    try {
      return await handler(context)
    } catch (thrown) {
      if (thrown instanceof Response) return thrown
      throw thrown
    }
  }
}

export function issueAccessToken(user) {
  const payload = { sub: user.id, role: user.role, exp: Date.now() + ACCESS_TOKEN_MINUTES * 60000 }
  return `mock.${btoa(JSON.stringify(payload))}`
}

export function authenticate(request, roles) {
  const header = request.headers.get('Authorization') ?? ''
  const token = header.replace(/^Bearer /, '')
  let payload = null
  try {
    payload = JSON.parse(atob(token.replace(/^mock\./, '')))
  } catch {
    throw fail(401, 'Please log in to continue.')
  }
  if (!payload || payload.exp < Date.now()) throw fail(401, 'Your session has expired.')
  const user = db.users.find((candidate) => candidate.id === payload.sub)
  if (!user || user.status === 'blocked') throw fail(401, 'Please log in to continue.')
  if (roles && !roles.includes(user.role)) throw fail(403, 'You do not have access to this action.')
  return user
}

export async function readBody(request) {
  try {
    return await request.json()
  } catch {
    return {}
  }
}

export function validate(rules) {
  const errors = Object.fromEntries(Object.entries(rules).filter(([, message]) => Boolean(message)))
  if (Object.keys(errors).length) throw fail(400, 'Please fix the highlighted fields.', { errors })
}

export function findOr404(collection, id, label) {
  const item = collection.find((entry) => entry.id === id)
  if (!item) throw fail(404, `${label} not found.`)
  return item
}

export const isEmail = (value) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value ?? '')

export function passwordProblem(password = '') {
  if (password.length < 8) return 'Use at least 8 characters'
  if (!/[A-Z]/.test(password) || !/\d/.test(password)) return 'Include an uppercase letter and a number'
  return null
}
