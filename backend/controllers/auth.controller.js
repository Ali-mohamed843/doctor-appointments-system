import { Doctor } from '../models/doctor.model.js'
import { Patient } from '../models/patient.model.js'
import { Specialty } from '../models/specialty.model.js'
import { burnPasswordCheck, User } from '../models/user.model.js'
import { sendPasswordSetup, sendVerification } from '../utils/account-links.js'
import { AppError } from '../utils/app-error.js'
import {
  REFRESH_COOKIE,
  refreshCookieOptions,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/auth-tokens.js'
import { limitEmails, limitLogins } from '../utils/limits.js'
import { consumeToken } from '../utils/one-time-tokens.js'
import { sendData, sendMessage } from '../utils/response.js'
import { getSettings } from '../utils/settings.js'
import { EMAIL, isId, normalizeEmail, passwordProblem, text, validate } from '../utils/validation.js'
import { publicUser } from '../utils/views.js'

function startSession(res, user) {
  res.cookie(REFRESH_COOKIE, signRefreshToken(user), refreshCookieOptions)
  return { accessToken: signAccessToken(user), user: publicUser(user) }
}

function endSession(res) {
  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions)
}

export async function register(req, res, next) {
  try {
    const body = req.body ?? {}
    const isDoctor = body.role === 'doctor'
    const email = normalizeEmail(body.email)
    const firstName = text(body.firstName, 60)
    const lastName = text(body.lastName, 60)
    const specialtyId = text(body.specialtyId, 40)
    const licenseNumber = text(body.licenseNumber, 40)
    const specialtyExists = isDoctor && isId(specialtyId) && (await Specialty.exists({ _id: specialtyId }))
    validate({
      role: ['patient', 'doctor'].includes(body.role) ? null : 'Choose patient or doctor',
      firstName: firstName ? null : 'First name is required',
      lastName: lastName ? null : 'Last name is required',
      email: EMAIL.test(email) ? null : 'Enter a valid email',
      password: passwordProblem(body.password),
      specialtyId: !isDoctor || specialtyExists ? null : 'Choose a specialty',
      licenseNumber: !isDoctor || licenseNumber ? null : 'License number is required',
    })
    if (await User.exists({ email })) {
      throw new AppError(409, 'An account with this email already exists.', {
        errors: { email: 'This email is already registered' },
      })
    }

    await limitEmails(req.ip, email)
    const user = await User.create({
      role: body.role,
      firstName,
      lastName,
      email,
      password: body.password,
      status: isDoctor ? 'pending' : 'active',
    })
    try {
      if (isDoctor) {
        const { defaultSlotMinutes } = await getSettings()
        await Doctor.create({
          user: user._id,
          specialty: specialtyId,
          licenseNumber,
          availability: { slotMinutes: defaultSlotMinutes },
        })
      } else {
        await Patient.create({ user: user._id })
      }
    } catch (error) {
      await User.deleteOne({ _id: user._id })
      throw error
    }

    await sendVerification(user)
    sendMessage(res, 'Check your inbox to confirm your email.', 201)
  } catch (error) {
    next(error)
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const user = await consumeToken('verify', req.body?.token)
    if (!user) throw new AppError(400, 'This confirmation link is invalid or has expired.')
    user.emailVerified = true
    await user.save()
    sendData(
      res,
      { message: 'Email confirmed.', role: user.role, status: user.status },
      200,
      'Email confirmed.',
    )
  } catch (error) {
    next(error)
  }
}

export async function resendVerification(req, res, next) {
  try {
    const email = normalizeEmail(req.body?.email)
    await limitEmails(req.ip, email)
    const user = await User.findOne({ email })
    if (user && !user.emailVerified) await sendVerification(user)
    sendMessage(res, 'If that account needs confirming, a new link is on its way.')
  } catch (error) {
    next(error)
  }
}

export async function login(req, res, next) {
  try {
    const email = normalizeEmail(req.body?.email)
    await limitLogins(req.ip, email)
    const user = await User.findOne({ email }).select('+password +tokenVersion')
    const passwordMatches = user ? await user.matchesPassword(req.body?.password) : await burnPasswordCheck()
    if (!passwordMatches) {
      throw new AppError(401, 'Email or password is incorrect.')
    }
    if (!user.emailVerified) {
      throw new AppError(403, 'Confirm your email before logging in.', { code: 'EMAIL_NOT_VERIFIED' })
    }
    if (user.status === 'blocked') {
      throw new AppError(403, 'This account has been blocked. Contact support for help.', {
        code: 'ACCOUNT_BLOCKED',
      })
    }
    sendData(res, startSession(res, user))
  } catch (error) {
    next(error)
  }
}

export async function refresh(req, res, next) {
  try {
    const payload = verifyRefreshToken(req.cookies?.[REFRESH_COOKIE])
    const user = payload && (await User.findById(payload.sub).select('+tokenVersion'))
    if (!user || user.tokenVersion !== payload.ver || user.status === 'blocked' || !user.emailVerified) {
      endSession(res)
      throw new AppError(401, 'No active session.')
    }
    sendData(res, startSession(res, user))
  } catch (error) {
    next(error)
  }
}

export function logout(req, res) {
  endSession(res)
  sendMessage(res, 'Logged out.')
}

export function me(req, res) {
  sendData(res, publicUser(req.user))
}

export async function changePassword(req, res, next) {
  try {
    const body = req.body ?? {}
    const user = await User.findById(req.user._id).select('+password +tokenVersion')
    validate({
      currentPassword: (await user.matchesPassword(body.currentPassword))
        ? null
        : 'Current password is incorrect',
      newPassword: passwordProblem(body.newPassword),
    })
    user.password = body.newPassword
    user.tokenVersion += 1
    await user.save()
    res.cookie(REFRESH_COOKIE, signRefreshToken(user), refreshCookieOptions)
    sendMessage(res, 'Password updated.')
  } catch (error) {
    next(error)
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = normalizeEmail(req.body?.email)
    await limitEmails(req.ip, email)
    const user = await User.findOne({ email })
    if (user) {
      await sendPasswordSetup(user, {
        subject: 'Reset your CareSlot password',
        title: 'Choose a new',
        accent: 'password.',
        lead: 'use the button below to set a new password for your account.',
      })
    }
    sendMessage(res, 'If an account exists for that email, a reset link is on its way.')
  } catch (error) {
    next(error)
  }
}

export async function resetPassword(req, res, next) {
  try {
    const body = req.body ?? {}
    validate({ password: passwordProblem(body.password) })
    const user = await consumeToken('reset', body.token)
    if (!user) throw new AppError(400, 'This reset link is invalid or has expired.')
    user.password = body.password
    user.emailVerified = true
    user.tokenVersion += 1
    await user.save()
    sendMessage(res, 'Password saved. You can log in now.')
  } catch (error) {
    next(error)
  }
}
