import { clinicInstant } from '@/lib/dates'

export function hoursUntil(appointment) {
  return (clinicInstant(appointment.date, appointment.startTime) - Date.now()) / 3600000
}

export function canChange(appointment, windowHours) {
  return ['pending', 'confirmed'].includes(appointment.status) && hoursUntil(appointment) >= windowHours
}
