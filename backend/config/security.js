import { rateLimit } from 'express-rate-limit'
import { CLIENT_URL } from './env.js'

const FIFTEEN_MINUTES = 15 * 60 * 1000

function tooMany(message) {
  return { success: false, message }
}

export const corsOptions = {
  origin: CLIENT_URL.split(',').map((origin) => origin.trim()),
  credentials: true,
}

export const apiLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 600,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: tooMany('Too many requests. Please slow down and try again shortly.'),
})

export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: tooMany('Too many attempts. Please wait a few minutes and try again.'),
})
