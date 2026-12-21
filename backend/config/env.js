import { fileURLToPath } from 'node:url'
import { config } from 'dotenv'

config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })

export const NODE_ENV = process.env.NODE_ENV || 'development'

function required(name) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is missing. Add it to backend/.env`)
  return value
}

function secret(name) {
  const value = required(name)
  if (value.length < 32) throw new Error(`${name} must be at least 32 characters long`)
  return value
}

export const IS_PRODUCTION = NODE_ENV === 'production'
export const PORT = Number(process.env.PORT || 5000)
export const MONGODB_URI = process.env.MONGODB_URI
export const MONGODB_DB = process.env.MONGODB_DB || 'careslot'
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'
export const APP_TIMEZONE = process.env.APP_TIMEZONE || 'Africa/Cairo'

export const JWT_ACCESS_SECRET = secret('JWT_ACCESS_SECRET')
export const JWT_REFRESH_SECRET = secret('JWT_REFRESH_SECRET')
export const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || '15m'
export const REFRESH_TOKEN_DAYS = Number(process.env.REFRESH_TOKEN_DAYS || 7)
export const COOKIE_SAME_SITE = process.env.COOKIE_SAME_SITE || 'lax'

export const SMTP_HOST = process.env.SMTP_HOST || ''
export const SMTP_PORT = Number(process.env.SMTP_PORT || 1025)
export const SMTP_SECURE = process.env.SMTP_SECURE === 'true'
export const SMTP_USER = process.env.SMTP_USER || ''
export const SMTP_PASS = process.env.SMTP_PASS || ''
export const MAIL_FROM = process.env.MAIL_FROM || 'CareSlot <no-reply@careslot.app>'

export const SEED_PASSWORD = process.env.SEED_PASSWORD || 'CareSlot#2026'

export const TRUST_PROXY = Number(process.env.TRUST_PROXY || 0)

process.env.TZ = APP_TIMEZONE
