export const APPOINTMENT_STATUS = {
  pending: {
    badge: 'bg-honey text-honey-ink',
    dot: 'bg-honey-deep',
    text: 'text-honey',
  },
  confirmed: {
    badge: 'bg-ember-soft text-ember-ink',
    dot: 'bg-ember',
    text: 'text-ember',
  },
  completed: {
    badge: 'bg-ink text-bone',
    dot: 'bg-ink',
    text: 'text-bone',
  },
  cancelled: {
    badge: 'bg-dust text-muted line-through',
    dot: 'bg-mist',
    text: 'text-faint',
  },
  rejected: {
    badge: 'bg-dust text-muted line-through',
    dot: 'bg-mist',
    text: 'text-faint',
  },
}

export const STATUS_LEGEND = ['pending', 'confirmed', 'completed', 'cancelled']

export const USER_STATUS = {
  pending: { badge: 'bg-honey text-honey-ink' },
  active: { badge: 'bg-ink text-bone' },
  blocked: { badge: 'bg-dust text-muted line-through' },
}

export function appointmentStatusKey(appointment) {
  if (appointment.status === 'cancelled' && appointment.cancelledBy === 'doctor') return 'rejected'
  return appointment.status
}

export function isActiveAppointment(appointment) {
  return appointment.status === 'pending' || appointment.status === 'confirmed'
}
