export const APPOINTMENT_STATUS = {
  pending: {
    label: 'Pending',
    badge: 'bg-honey text-honey-ink',
    dot: 'bg-honey-deep',
    meaning: 'waiting for the doctor',
    text: 'text-honey',
  },
  confirmed: {
    label: 'Confirmed',
    badge: 'bg-ember-soft text-ember-ink',
    dot: 'bg-ember',
    meaning: "you're booked",
    text: 'text-ember',
  },
  completed: {
    label: 'Completed',
    badge: 'bg-ink text-bone',
    dot: 'bg-ink',
    meaning: 'visit happened',
    text: 'text-bone',
  },
  cancelled: {
    label: 'Cancelled',
    badge: 'bg-dust text-muted line-through',
    dot: 'bg-mist',
    meaning: 'by you or the doctor',
    text: 'text-faint',
  },
  rejected: {
    label: 'Declined',
    badge: 'bg-dust text-muted line-through',
    dot: 'bg-mist',
    meaning: 'the doctor could not take it',
    text: 'text-faint',
  },
}

export const STATUS_LEGEND = ['pending', 'confirmed', 'completed', 'cancelled']

export const USER_STATUS = {
  pending: { label: 'Needs approval', badge: 'bg-honey text-honey-ink' },
  active: { label: 'Active', badge: 'bg-ink text-bone' },
  blocked: { label: 'Blocked', badge: 'bg-dust text-muted line-through' },
}

export function appointmentStatusKey(appointment) {
  if (appointment.status === 'cancelled' && appointment.cancelledBy === 'doctor') return 'rejected'
  return appointment.status
}

export function isActiveAppointment(appointment) {
  return appointment.status === 'pending' || appointment.status === 'confirmed'
}
