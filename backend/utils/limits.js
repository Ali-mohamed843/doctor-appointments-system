import { ipKeyGenerator } from 'express-rate-limit'
import { RateLimit } from '../models/rate-limit.model.js'
import { AppError } from './app-error.js'
import { hashToken } from './auth-tokens.js'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const LOGINS_PER_ACCOUNT = 10
const EMAILS_PER_ADDRESS = 5
const EMAILS_PER_VISITOR = 10
const TOO_MANY_LOGINS = 'Too many attempts. Please wait a few minutes and try again.'
const TOO_MANY_EMAILS =
  'Too many emails were requested. Check your inbox and spam folder, or try again in an hour.'

async function countHit(key, windowMs) {
  const now = new Date()
  const isOpen = { $gt: ['$expiresAt', now] }
  const row = await RateLimit.findOneAndUpdate(
    { _id: hashToken(key) },
    [
      {
        $set: {
          hits: { $cond: [isOpen, { $add: ['$hits', 1] }, 1] },
          expiresAt: { $cond: [isOpen, '$expiresAt', new Date(now.getTime() + windowMs)] },
        },
      },
    ],
    { upsert: true, returnDocument: 'after', updatePipeline: true },
  ).lean()
  return row.hits
}

function visitor(ip) {
  return ip ? ipKeyGenerator(ip) : 'unknown'
}

export async function limitLogins(ip, email) {
  const hits = await countHit(`login:${visitor(ip)}:${email}`, 15 * MINUTE)
  if (hits > LOGINS_PER_ACCOUNT) throw new AppError(429, TOO_MANY_LOGINS)
}

export async function limitEmails(ip, email) {
  const fromVisitor = await countHit(`email-from:${visitor(ip)}`, HOUR)
  if (fromVisitor > EMAILS_PER_VISITOR) throw new AppError(429, TOO_MANY_EMAILS)
  const toAddress = await countHit(`email-to:${email}`, HOUR)
  if (toAddress > EMAILS_PER_ADDRESS) throw new AppError(429, TOO_MANY_EMAILS)
}
