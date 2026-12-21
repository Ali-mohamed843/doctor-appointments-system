import { z } from 'zod'

export const PASSWORD_RULES = [
  { label: '8+ characters', test: (value) => value.length >= 8 },
  { label: 'Uppercase', test: (value) => /[A-Z]/.test(value) },
  { label: 'Number', test: (value) => /\d/.test(value) },
  { label: 'Symbol', test: (value) => /[^A-Za-z0-9]/.test(value) },
]

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email, like name@example.com'))

export const passwordField = z
  .string()
  .min(8, 'Use at least 8 characters')
  .regex(/[A-Z]/, 'Add an uppercase letter')
  .regex(/\d/, 'Add a number')

const requiredText = (message) => z.string().trim().min(1, message)

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password'),
})

export const registerSchema = z
  .object({
    role: z.enum(['patient', 'doctor']),
    firstName: requiredText('First name is required').max(50),
    lastName: requiredText('Last name is required').max(50),
    email: emailField,
    password: passwordField,
    specialtyId: z.string().optional(),
    licenseNumber: z.string().trim().max(30).optional(),
  })
  .superRefine((data, context) => {
    if (data.role !== 'doctor') return
    if (!data.specialtyId) {
      context.addIssue({ code: 'custom', path: ['specialtyId'], message: 'Choose a specialty' })
    }
    if (!data.licenseNumber) {
      context.addIssue({ code: 'custom', path: ['licenseNumber'], message: 'License number is required' })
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
    message: 'Passwords do not match',
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
