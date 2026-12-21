import { Token } from '../models/token.model.js'
import { User } from '../models/user.model.js'
import { hashToken, randomToken } from './auth-tokens.js'

const DEFAULT_HOURS = { verify: 24, reset: 1 }

export async function issueToken(kind, userId, hours = DEFAULT_HOURS[kind]) {
  const token = randomToken()
  await Token.deleteMany({ user: userId, kind })
  await Token.create({
    user: userId,
    kind,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + hours * 3600000),
  })
  return token
}

export async function consumeToken(kind, token) {
  if (typeof token !== 'string' || token.length !== 64) return null
  const entry = await Token.findOneAndDelete({ tokenHash: hashToken(token), kind })
  if (!entry || entry.expiresAt < new Date()) return null
  return User.findById(entry.user).select('+tokenVersion')
}
