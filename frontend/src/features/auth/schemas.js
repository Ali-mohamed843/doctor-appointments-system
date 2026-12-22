import { z } from 'zod'

export const PASSWORD_RULES = [
  { label: 'auth.rules.length', test: (value) => value.length >= 8 },
  { label: 'auth.rules.upper', test: (value) => /[A-Z]/.test(value) },
  { label: 'auth.rules.number', test: (value) => /\d/.test(value) },
  { label: 'auth.rules.symbol', test: (value) => /[^A-Za-z0-9]/.test(value) },
]

export const emailField = z.string().trim().toLowerCase().pipe(z.email('validation.email'))

export const passwordField = z
  .string()
  .min(8, 'validation.passwordLength')
  .regex(/[A-Z]/, 'validation.passwordUpper')
  .regex(/\d/, 'validation.passwordNumber')

const requiredText = (message) => z.string().trim().min(1, message)

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'validation.passwordRequired'),
})

export const registerSchema = z
  .object({
    role: z.enum(['patient', 'doctor']),
    firstName: requiredText('validation.firstName').max(50, 'validation.tooLong'),
    lastName: requiredText('validation.lastName').max(50, 'validation.tooLong'),
    email: emailField,
    password: passwordField,
    specialtyId: z.string().optional(),
    licenseNumber: z.string().trim().max(30, 'validation.tooLong').optional(),
  })
  .superRefine((data, context) => {
    if (data.role !== 'doctor') return
    if (!data.specialtyId) {
      context.addIssue({ code: 'custom', path: ['specialtyId'], message: 'validation.specialty' })
    }
    if (!data.licenseNumber) {
      context.addIssue({ code: 'custom', path: ['licenseNumber'], message: 'validation.license' })
    }
  })

export const emailOnlySchema = z.object({ email: emailField })

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'validation.passwordMatch',
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'validation.currentPassword'),
    newPassword: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'validation.passwordMatch',
  })
