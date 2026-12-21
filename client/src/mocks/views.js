import { db } from './db'
import { nextAvailableSlot, workingDays } from './scheduling'

export function publicUser(user) {
  const { password: _password, ...rest } = user
  return rest
}

export function specialtyOf(doctorId) {
  const profile = db.doctorProfiles[doctorId]
  return db.specialties.find((specialty) => specialty.id === profile?.specialtyId) ?? null
}

export function doctorCard(user) {
  const profile = db.doctorProfiles[user.id] ?? {}
  const availability = db.availability[user.id]
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    specialty: specialtyOf(user.id),
    bio: profile.bio ?? '',
    experienceYears: profile.experienceYears ?? 0,
    fee: profile.fee ?? 0,
    rating: profile.rating ?? null,
    clinicName: profile.clinicName ?? '',
    location: profile.location ?? '',
    phone: user.phone,
    slotMinutes: availability?.slotMinutes ?? db.settings.defaultSlotMinutes,
    workingDays: workingDays(user.id),
    nextAvailable: nextAvailableSlot(user.id),
  }
}

export function doctorAccount(user) {
  const profile = db.doctorProfiles[user.id] ?? {}
  return {
    ...publicUser(user),
    specialtyId: profile.specialtyId ?? '',
    specialty: specialtyOf(user.id),
    licenseNumber: profile.licenseNumber ?? '',
    bio: profile.bio ?? '',
    experienceYears: profile.experienceYears ?? 0,
    fee: profile.fee ?? 0,
    clinicName: profile.clinicName ?? '',
    location: profile.location ?? '',
  }
}

export function patientAccount(user) {
  return { ...publicUser(user), ...db.patientProfiles[user.id] }
}

function personSummary(userId) {
  const user = db.users.find((candidate) => candidate.id === userId)
  if (!user) return null
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
  }
}

export function appointmentView(appointment) {
  const doctor = personSummary(appointment.doctorId)
  const profile = db.doctorProfiles[appointment.doctorId] ?? {}
  return {
    ...appointment,
    doctor: doctor && {
      ...doctor,
      specialty: specialtyOf(appointment.doctorId),
      location: profile.location ?? '',
      clinicName: profile.clinicName ?? '',
    },
    patient: personSummary(appointment.patientId),
  }
}
