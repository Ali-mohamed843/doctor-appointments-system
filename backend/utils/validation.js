import mongoose from 'mongoose'
import { AppError } from './app-error.js'
import { parseISODate, toISODate } from './dates.js'

export const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
export const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

export function validate(rules) {
  const errors = Object.fromEntries(Object.entries(rules).filter(([, message]) => Boolean(message)))
  if (Object.keys(errors).length) throw new AppError(400, 'Please fix the highlighted fields.', { errors })
}

export function isDate(value) {
  return typeof value === 'string' && DATE.test(value) && toISODate(parseISODate(value)) === value
}

export function text(value, max = 200) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

export function isId(value) {
  return typeof value === 'string' && mongoose.isObjectIdOrHexString(value)
}

export function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Use at least 8 characters'
  if (password.length > 128) return 'Use at most 128 characters'
  if (!/[A-Z]/.test(password) || !/\d/.test(password)) return 'Include an uppercase letter and a number'
  return null
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function queryValue(value) {
  return typeof value === 'string' ? value.trim() : ''
}
