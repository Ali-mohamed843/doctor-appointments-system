import mongoose from 'mongoose'
import { AppError } from '../utils/app-error.js'

const FALLBACK = 'Something went wrong. Please try again.'

function duplicateKey(error) {
  const field = Object.keys(error.keyPattern ?? error.keyValue ?? {})[0] ?? 'value'
  const label =
    field === 'email' ? 'An account with this email already exists.' : 'This record already exists.'
  return { status: 409, message: label, extra: { errors: { [field]: 'Already exists' } } }
}

function validationErrors(error) {
  const errors = Object.fromEntries(
    Object.entries(error.errors).map(([path, detail]) => [path.split('.').pop(), detail.message]),
  )
  return { status: 400, message: 'Please fix the highlighted fields.', extra: { errors } }
}

function describe(error) {
  if (error instanceof AppError) return { status: error.status, message: error.message, extra: error.extra }
  if (error instanceof mongoose.Error.CastError) return { status: 404, message: 'Not found.' }
  if (error instanceof mongoose.Error.ValidationError) return validationErrors(error)
  if (error?.code === 11000) return duplicateKey(error)
  if (error?.type === 'entity.parse.failed')
    return { status: 400, message: 'The request body is not valid JSON.' }
  if (error?.type === 'entity.too.large') return { status: 413, message: 'The request is too large.' }
  return { status: 500, message: FALLBACK }
}

export function notFoundRoute(req, res, next) {
  next(new AppError(404, 'This endpoint does not exist.'))
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  const { status, message, extra = {} } = describe(error)
  if (status >= 500) console.error(error)
  res.status(status).json({ success: false, message, ...extra })
}
