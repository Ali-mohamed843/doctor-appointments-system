import { describe, expect, test } from 'vitest'
import { changePasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from './schemas.js'

const patient = {
  role: 'patient',
  firstName: 'Sara',
  lastName: 'Tester',
  email: 'sara@example.com',
  password: 'Strong#Pass1',
}

function messages(result) {
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

describe('loginSchema', () => {
  test('trims and lowercases the email', () => {
    const result = loginSchema.parse({ email: '  Sara@Example.COM ', password: 'x' })
    expect(result.email).toBe('sara@example.com')
  })

  test('requires a valid email and a password', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: '' })
    expect(result.success).toBe(false)
    expect(Object.keys(messages(result))).toEqual(['email', 'password'])
  })
})

describe('registerSchema', () => {
  test('accepts a complete patient', () => {
    expect(registerSchema.safeParse(patient).success).toBe(true)
  })

  test('explains what a weak password is missing', () => {
    const noUpper = registerSchema.safeParse({ ...patient, password: 'weakpass1' })
    expect(messages(noUpper).password).toBe('Add an uppercase letter')
    const short = registerSchema.safeParse({ ...patient, password: 'Ab1' })
    expect(messages(short).password).toBe('Use at least 8 characters')
  })

  test('doctors must give a specialty and license number', () => {
    const result = registerSchema.safeParse({ ...patient, role: 'doctor' })
    expect(messages(result)).toMatchObject({
      specialtyId: 'Choose a specialty',
      licenseNumber: 'License number is required',
    })
  })

  test('only patient and doctor can sign up', () => {
    expect(registerSchema.safeParse({ ...patient, role: 'admin' }).success).toBe(false)
  })
})

describe('password confirmation', () => {
  test('reset needs matching passwords', () => {
    const result = resetPasswordSchema.safeParse({ password: 'Strong#Pass1', confirmPassword: 'Other#Pass1' })
    expect(messages(result).confirmPassword).toBe('Passwords do not match')
  })

  test('change password accepts a matching strong password', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'Old#Pass1',
      newPassword: 'Brand#New2',
      confirmPassword: 'Brand#New2',
    })
    expect(result.success).toBe(true)
  })
})
