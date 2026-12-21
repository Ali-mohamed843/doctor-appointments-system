import cors from 'cors'
import helmet from 'helmet'
import { apiLimiter, corsOptions } from '../config/security.js'

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function scrub(value) {
  if (Array.isArray(value)) {
    value.forEach(scrub)
    return
  }
  if (!value || typeof value !== 'object') return
  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.') || FORBIDDEN_KEYS.has(key)) {
      delete value[key]
    } else {
      scrub(value[key])
    }
  }
}

function sanitizeBody(req, res, next) {
  scrub(req.body)
  next()
}

export const securityMiddleware = [helmet(), cors(corsOptions), apiLimiter, sanitizeBody]
