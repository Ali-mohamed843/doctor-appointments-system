const locale = 'en-GB'

export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseISODate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function today() {
  return toISODate(new Date())
}

export function daysBetween(fromISO, toISO) {
  return Math.round((parseISODate(toISO) - parseISODate(fromISO)) / 86400000)
}

function format(value, options) {
  const date = typeof value === 'string' ? parseISODate(value) : value
  return new Intl.DateTimeFormat(locale, options).format(date)
}

export const formatWeekdayShort = (value) => format(value, { weekday: 'short' })
export const formatMonthShort = (value) => format(value, { month: 'short' }).toUpperCase()
export const formatDayNumber = (value) => format(value, { day: 'numeric' })
export const formatLongDate = (value) =>
  format(value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const formatDayMonth = (value) => format(value, { weekday: 'long', day: 'numeric', month: 'long' })
export const formatShortDate = (value) => format(value, { day: '2-digit', month: 'short', year: 'numeric' })
export const formatMonthYear = (value) => format(value, { month: 'long', year: 'numeric' })

export function formatRelativeDay(value) {
  const offset = daysBetween(today(), value)
  if (offset === 0) return 'Today'
  if (offset === 1) return 'Tomorrow'
  if (offset > 1 && offset < 7) return formatWeekdayShort(value)
  return format(value, { day: 'numeric', month: 'short' })
}

export function describeDistance(value) {
  const offset = daysBetween(today(), value)
  if (offset === 0) return 'today'
  if (offset === 1) return 'tomorrow'
  if (offset > 1) return `in ${offset} days`
  return format(value, { day: 'numeric', month: 'short' })
}

export function greeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}
