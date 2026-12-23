import { User } from '../models/user.model.js'
import { AppError } from './app-error.js'
import { EMAIL, normalizeEmail, passwordProblem, text } from './validation.js'

export async function createAdmin(details) {
  const firstName = text(details.firstName, 60)
  const lastName = text(details.lastName, 60)
  const email = normalizeEmail(details.email)
  const problem =
    (!firstName && 'First name is required') ||
    (!lastName && 'Last name is required') ||
    (!EMAIL.test(email) && 'Enter a valid email') ||
    passwordProblem(details.password)
  if (problem) throw new AppError(400, problem)
  if (await User.exists({ email })) throw new AppError(409, 'An account with this email already exists.')
  return User.create({
    role: 'admin',
    firstName,
    lastName,
    email,
    password: details.password,
    status: 'active',
    emailVerified: true,
  })
}
