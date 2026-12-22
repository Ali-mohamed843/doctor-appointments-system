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

export function shiftDate(isoDate, days) {
  return toISODate(addDays(parseISODate(isoDate), days))
}

export function daysBetween(fromISO, toISO) {
  return Math.round((parseISODate(toISO) - parseISODate(fromISO)) / 86400000)
}

export function nowMinutes() {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

export function hoursUntil(date, time) {
  return (new Date(`${date}T${time}:00`) - Date.now()) / 3600000
}

export function formatLongDate(isoDate) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseISODate(isoDate))
}

export function dateTile(isoDate) {
  const date = parseISODate(isoDate)
  const part = (options) => new Intl.DateTimeFormat('en-GB', options).format(date)
  return {
    weekday: part({ weekday: 'short' }).toUpperCase(),
    day: part({ day: 'numeric' }),
    month: part({ month: 'short' }),
  }
}
