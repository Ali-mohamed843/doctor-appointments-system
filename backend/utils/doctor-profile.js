import { Specialty } from '../models/specialty.model.js'
import { isId, text, validate } from './validation.js'

function number(value) {
  if (value === '' || value === null || value === undefined) return Number.NaN
  return Number(value)
}

export async function readDoctorProfile(body = {}, { requireLicense = false } = {}) {
  const firstName = text(body.firstName, 60)
  const lastName = text(body.lastName, 60)
  const specialtyId = text(body.specialtyId, 40)
  const fee = number(body.fee)
  const experienceYears = number(body.experienceYears)
  const licenseNumber = text(body.licenseNumber, 40)
  const specialtyExists = isId(specialtyId) && (await Specialty.exists({ _id: specialtyId }))
  validate({
    firstName: firstName ? null : 'First name is required',
    lastName: lastName ? null : 'Last name is required',
    specialtyId: specialtyExists ? null : 'Choose a specialty',
    fee: fee >= 0 && fee <= 100000 ? null : 'Fee cannot be negative',
    experienceYears: experienceYears >= 0 && experienceYears <= 70 ? null : 'Years cannot be negative',
    licenseNumber: !requireLicense || licenseNumber ? null : 'License number is required',
  })
  return {
    user: { firstName, lastName, phone: text(body.phone, 30) },
    profile: {
      specialty: specialtyId,
      ...(body.licenseNumber !== undefined && { licenseNumber }),
      bio: text(body.bio, 1000),
      experienceYears,
      fee,
      clinicName: text(body.clinicName, 80),
      location: text(body.location, 120),
    },
  }
}
