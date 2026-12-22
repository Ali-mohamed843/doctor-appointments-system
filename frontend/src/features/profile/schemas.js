import { z } from 'zod'

const name = (message) => z.string().trim().min(1, message).max(50, 'validation.tooLong')
const phone = z
  .string()
  .trim()
  .regex(/^[+\d\s()-]{0,20}$/, 'validation.phone')

export const patientProfileSchema = z.object({
  firstName: name('validation.firstName'),
  lastName: name('validation.lastName'),
  phone,
  dateOfBirth: z
    .string()
    .refine((value) => !value || value < new Date().toISOString().slice(0, 10), 'validation.pastDate'),
  gender: z.enum(['', 'female', 'male']),
})

export const doctorProfileSchema = z.object({
  firstName: name('validation.firstName'),
  lastName: name('validation.lastName'),
  phone,
  specialtyId: z.string().min(1, 'validation.specialty'),
  experienceYears: z
    .number({ error: 'validation.number' })
    .int('validation.wholeYears')
    .min(0, 'validation.years')
    .max(70, 'validation.years'),
  fee: z.number({ error: 'validation.number' }).min(0, 'validation.fee').max(100000, 'validation.feeMax'),
  clinicName: z.string().trim().max(80, 'validation.tooLong'),
  location: z.string().trim().max(120, 'validation.tooLong'),
  bio: z.string().trim().max(600, 'validation.bio'),
})
