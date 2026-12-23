import i18n, { currentLocale } from '@/i18n'

const CLINIC_TIME_ZONE = import.meta.env.VITE_CLINIC_TIMEZONE || 'Africa/Cairo'

const clinicClock = new Intl.DateTimeFormat('en-US', {
  timeZone: CLINIC_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function clinicTime(instant) {
  const parts = Object.fromEntries(clinicClock.formatToParts(instant).map(({ type, value }) => [type, value]))
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}:${parts.second}`,
  }
}

function clinicOffset(instant) {
  const { date, time } = clinicTime(instant)
  return Date.parse(`${date}T${time}Z`) - Math.floor(instant / 1000) * 1000
}

export function clinicInstant(isoDate, time) {
  const wallClock = Date.parse(`${isoDate}T${time}:00Z`)
  const guess = wallClock - clinicOffset(wallClock)
  return wallClock - clinicOffset(guess)
}

export function nowMinutes() {
  const [hours, minutes] = clinicTime(Date.now()).time.split(':').map(Number)
  return hours * 60 + minutes
}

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
  return clinicTime(Date.now()).date
}

export function daysBetween(fromISO, toISO) {
  return Math.round((parseISODate(toISO) - parseISODate(fromISO)) / 86400000)
}

function format(value, options) {
  const date = typeof value === 'string' ? parseISODate(value) : value
  return new Intl.DateTimeFormat(currentLocale(), options).format(date)
}

export const formatWeekdayShort = (value) => format(value, { weekday: 'short' })
export const formatWeekday = (index, weekday = 'long') => format(new Date(2023, 0, 1 + index), { weekday })
export const formatMonthShort = (value) => format(value, { month: 'short' }).toUpperCase()
export const formatDayNumber = (value) => format(value, { day: 'numeric' })
export const formatLongDate = (value) =>
  format(value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const formatDayMonth = (value) => format(value, { weekday: 'long', day: 'numeric', month: 'long' })
export const formatDayMonthShort = (value) => format(value, { day: 'numeric', month: 'short' })
export const formatShortDate = (value) => format(value, { day: '2-digit', month: 'short', year: 'numeric' })
export const formatMonthYear = (value) => format(value, { month: 'long', year: 'numeric' })

export function formatRelativeDay(value) {
  const offset = daysBetween(today(), value)
  if (offset === 0) return i18n.t('common.dates.today')
  if (offset === 1) return i18n.t('common.dates.tomorrow')
  if (offset > 1 && offset < 7) return formatWeekdayShort(value)
  return format(value, { day: 'numeric', month: 'short' })
}

export function describeDistance(value) {
  const offset = daysBetween(today(), value)
  if (offset === 0) return i18n.t('common.dates.todayInline')
  if (offset === 1) return i18n.t('common.dates.tomorrowInline')
  if (offset > 1) return i18n.t('common.dates.inDays', { count: offset })
  return format(value, { day: 'numeric', month: 'short' })
}

export function greeting() {
  const hour = Math.floor(nowMinutes() / 60)
  if (hour < 12) return i18n.t('common.greeting.morning')
  if (hour < 18) return i18n.t('common.greeting.afternoon')
  return i18n.t('common.greeting.evening')
}
