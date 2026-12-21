import { Appointment } from '../models/appointment.model.js'
import { Doctor } from '../models/doctor.model.js'
import { specialtyView } from './views.js'

const PERSON_FIELDS = 'firstName lastName email phone'

function person(user, fallbackId) {
  if (!user?._id) {
    return { id: String(fallbackId), firstName: 'Deleted', lastName: 'account', email: '', phone: '' }
  }
  return {
    id: String(user._id),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone ?? '',
  }
}

function idOf(ref) {
  return String(ref?._id ?? ref)
}

export async function presentAppointments(appointments) {
  if (!appointments.length) return []
  const populated = await Appointment.populate(appointments, [
    { path: 'doctor', select: PERSON_FIELDS },
    { path: 'patient', select: PERSON_FIELDS },
  ])
  const doctorIds = [...new Set(populated.map((appointment) => idOf(appointment.doctor)))]
  const profiles = await Doctor.find({ user: { $in: doctorIds } })
    .select('user specialty location clinicName')
    .populate('specialty')
    .lean()
  const profileByDoctor = new Map(profiles.map((profile) => [String(profile.user), profile]))

  return populated.map((appointment) => {
    const doctorId = idOf(appointment.doctor)
    const patientId = idOf(appointment.patient)
    const profile = profileByDoctor.get(doctorId)
    return {
      id: String(appointment._id),
      doctorId,
      patientId,
      date: appointment.date,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      status: appointment.status,
      reason: appointment.reason,
      doctorNote: appointment.doctorNote,
      cancelledBy: appointment.cancelledBy,
      createdAt: appointment.createdAt,
      doctor: {
        ...person(appointment.doctor, doctorId),
        specialty: specialtyView(profile?.specialty),
        location: profile?.location ?? '',
        clinicName: profile?.clinicName ?? '',
      },
      patient: person(appointment.patient, patientId),
    }
  })
}

export async function presentAppointment(appointment) {
  const [view] = await presentAppointments([appointment])
  return view
}
