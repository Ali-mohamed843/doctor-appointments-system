import { formatRelativeDay } from '@/lib/dates'

export function formatNextAvailable(nextAvailable) {
  if (!nextAvailable) return 'Fully booked for 2 weeks'
  return `${formatRelativeDay(nextAvailable.date)}, ${nextAvailable.time}`
}

export function formatFee(fee) {
  return `${new Intl.NumberFormat('en-US').format(fee)} EGP`
}
