export const APPOINTMENT_STATUS = {
  pending: { label: 'Pending', badge: 'bg-amber-100 text-amber-800', dot: 'bg-amber-600' },
  confirmed: { label: 'Confirmed', badge: 'bg-brand-100 text-brand-800', dot: 'bg-brand-700' },
  completed: { label: 'Completed', badge: 'bg-blue-100 text-blue-800', dot: 'bg-blue-600' },
  cancelled: { label: 'Cancelled', badge: 'bg-rose-100 text-rose-800', dot: 'bg-rose-600' },
  rejected: { label: 'Rejected', badge: 'bg-rose-100 text-rose-800', dot: 'bg-rose-600' },
}

export const STATUS_LEGEND = ['pending', 'confirmed', 'completed', 'cancelled']

export const USER_STATUS = {
  pending: { label: 'Pending', badge: 'bg-amber-100 text-amber-800' },
  active: { label: 'Active', badge: 'bg-brand-100 text-brand-800' },
  blocked: { label: 'Blocked', badge: 'bg-rose-100 text-rose-800' },
}

export function appointmentStatusKey(appointment) {
  if (appointment.status === 'cancelled' && appointment.cancelledBy === 'doctor') return 'rejected'
  return appointment.status
}

export function isActiveAppointment(appointment) {
  return appointment.status === 'pending' || appointment.status === 'confirmed'
}
