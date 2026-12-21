import { nextAvailableSlot, workingDays } from './scheduling.js'

export function publicUser(user) {
  return {
    id: String(user._id),
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    status: user.status,
    emailVerified: user.emailVerified,
    phone: user.phone ?? '',
    createdAt: user.createdAt,
  }
}

export function specialtyView(specialty) {
  if (!specialty?._id) return null
  return { id: String(specialty._id), name: specialty.name, description: specialty.description ?? '' }
}

export function availabilityView(availability) {
  return {
    slotMinutes: availability.slotMinutes,
    weekly: availability.weekly.map((day) => ({
      day: day.day,
      enabled: day.enabled,
      ranges: day.ranges.map((range) => ({ start: range.start, end: range.end })),
    })),
    timeOff: availability.timeOff.map((period) => ({
      id: String(period._id),
      label: period.label,
      from: period.from,
      to: period.to,
    })),
  }
}

export function doctorCard(user, doctor, takenOn) {
  const doctorId = String(user._id)
  return {
    id: doctorId,
    firstName: user.firstName,
    lastName: user.lastName,
    specialty: specialtyView(doctor.specialty),
    bio: doctor.bio,
    experienceYears: doctor.experienceYears,
    fee: doctor.fee,
    rating: doctor.rating ?? null,
    clinicName: doctor.clinicName,
    location: doctor.location,
    phone: user.phone ?? '',
    slotMinutes: doctor.availability.slotMinutes,
    workingDays: workingDays(doctor.availability),
    nextAvailable: nextAvailableSlot(doctor.availability, (date) => takenOn(doctorId, date)),
  }
}

export function doctorAccount(user, doctor) {
  return {
    ...publicUser(user),
    specialtyId: doctor?.specialty?._id ? String(doctor.specialty._id) : '',
    specialty: specialtyView(doctor?.specialty),
    licenseNumber: doctor?.licenseNumber ?? '',
    bio: doctor?.bio ?? '',
    experienceYears: doctor?.experienceYears ?? 0,
    fee: doctor?.fee ?? 0,
    clinicName: doctor?.clinicName ?? '',
    location: doctor?.location ?? '',
  }
}

export function patientAccount(user, patient) {
  return { ...publicUser(user), dateOfBirth: patient?.dateOfBirth ?? '', gender: patient?.gender ?? '' }
}
