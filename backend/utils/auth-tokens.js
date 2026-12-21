import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import {
  ACCESS_TOKEN_TTL,
  COOKIE_SAME_SITE,
  IS_PRODUCTION,
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  REFRESH_TOKEN_DAYS,
} from '../config/env.js'
import { isId } from './validation.js'

export const REFRESH_COOKIE = 'careslot_refresh'

export const refreshCookieOptions = {
  httpOnly: true,
  secure: IS_PRODUCTION || COOKIE_SAME_SITE === 'none',
  sameSite: COOKIE_SAME_SITE,
  path: '/api/v1/auth',
  maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
}

export function signAccessToken(user) {
  return jwt.sign({ role: user.role, ver: user.tokenVersion }, JWT_ACCESS_SECRET, {
    subject: String(user._id),
    expiresIn: ACCESS_TOKEN_TTL,
    algorithm: 'HS256',
  })
}

export function signRefreshToken(user) {
  return jwt.sign({ ver: user.tokenVersion }, JWT_REFRESH_SECRET, {
    subject: String(user._id),
    expiresIn: `${REFRESH_TOKEN_DAYS}d`,
    algorithm: 'HS256',
  })
}

function verify(token, secret) {
  if (typeof token !== 'string' || !token) return null
  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] })
    return isId(payload.sub) ? payload : null
  } catch {
    return null
  }
}

export const verifyAccessToken = (token) => verify(token, JWT_ACCESS_SECRET)
export const verifyRefreshToken = (token) => verify(token, JWT_REFRESH_SECRET)

export function randomToken() {
  return crypto.randomBytes(32).toString('hex')
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}
