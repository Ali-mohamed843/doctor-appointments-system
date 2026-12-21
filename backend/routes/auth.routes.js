import { Router } from 'express'
import { authLimiter } from '../config/security.js'
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  me,
  refresh,
  register,
  resendVerification,
  resetPassword,
  verifyEmail,
} from '../controllers/auth.controller.js'
import { authenticate } from '../middlewares/auth.middleware.js'

const authRouter = Router()

authRouter.post('/register', authLimiter, register)
authRouter.post('/verify-email', authLimiter, verifyEmail)
authRouter.post('/resend-verification', authLimiter, resendVerification)
authRouter.post('/login', authLimiter, login)
authRouter.post('/refresh', refresh)
authRouter.post('/logout', logout)
authRouter.get('/me', authenticate, me)
authRouter.patch('/password', authLimiter, authenticate, changePassword)
authRouter.post('/forgot-password', authLimiter, forgotPassword)
authRouter.post('/reset-password', authLimiter, resetPassword)

export default authRouter
