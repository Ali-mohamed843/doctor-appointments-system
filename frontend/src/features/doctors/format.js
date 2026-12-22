import i18n, { formatNumber } from '@/i18n'
import { formatRelativeDay } from '@/lib/dates'

export function formatNextAvailable(nextAvailable) {
  if (!nextAvailable) return i18n.t('doctors.fullyBooked')
  return i18n.t('doctors.nextAvailable', {
    day: formatRelativeDay(nextAvailable.date),
    time: nextAvailable.time,
  })
}

export function formatFee(fee) {
  return i18n.t('common.price', { amount: formatNumber(fee) })
}
