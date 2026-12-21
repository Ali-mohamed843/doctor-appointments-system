import { User } from '../models/user.model.js'
import { AppError } from '../utils/app-error.js'
import { verifyAccessToken } from '../utils/auth-tokens.js'

export async function authenticate(req, res, next) {
  try {
    const [scheme, token] = (req.get('authorization') ?? '').split(' ')
    if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Please log in to continue.')
    const payload = verifyAccessToken(token)
    if (!payload) throw new AppError(401, 'Your session has expired.')
    const user = await User.findById(payload.sub).select('+tokenVersion')
    if (!user || user.status === 'blocked' || user.tokenVersion !== payload.ver) {
      throw new AppError(401, 'Please log in to continue.')
    }
    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, 'You do not have access to this action.'))
    }
    next()
  }
}
