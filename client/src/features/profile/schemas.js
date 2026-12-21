import { z } from 'zod'

const name = (label) => z.string().trim().min(1, `${label} is required`).max(50)
const phone = z
  .string()
  .trim()
  .regex(/^[+\d\s()-]{0,20}$/, 'Use digits, spaces and + only')

export const patientProfileSchema = z.object({
  firstName: name('First name'),
  lastName: name('Last name'),
  phone,
  dateOfBirth: z
    .string()
    .refine((value) => !value || value < new Date().toISOString().slice(0, 10), 'Pick a past date'),
  gender: z.enum(['', 'female', 'male']),
})

export const doctorProfileSchema = z.object({
  firstName: name('First name'),
  lastName: name('Last name'),
  phone,
  specialtyId: z.string().min(1, 'Choose a specialty'),
  experienceYears: z.number({ error: 'Enter a number' }).int('Use whole years').min(0).max(70),
  fee: z.number({ error: 'Enter a number' }).min(0, 'Fee cannot be negative').max(100000),
  clinicName: z.string().trim().max(80),
  location: z.string().trim().max(120),
  bio: z.string().trim().max(600, 'Keep it under 600 characters'),
})
