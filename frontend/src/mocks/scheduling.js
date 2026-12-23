import { addDays, daysBetween, nowMinutes, parseISODate, toISODate, today } from '@/lib/dates'
import { addMinutes, DAY_NAMES, slotStarts, toMinutes } from '@/lib/schedule'
import { db } from './db'

const ACTIVE = new Set(['pending', 'confirmed'])

export function isOnTimeOff(availability, date) {
  return availability.timeOff.some((period) => date >= period.from && date <= period.to)
}

function isBusy(person, date, startTime, endTime, ignoreId) {
  return db.appointments.some(
    (item) =>
      item[person.field] === person.id &&
      item.date === date &&
      item.startTime < endTime &&
      item.endTime > startTime &&
      ACTIVE.has(item.status) &&
      item.id !== ignoreId,
  )
}

export function slotsForDate(doctorId, date, ignoreId) {
  const availability = db.availability[doctorId]
  const weekday = availability?.weekly.find((entry) => entry.day === parseISODate(date).getDay())
  if (!availability || !weekday?.enabled || isOnTimeOff(availability, date)) {
    return { date, off: true, slots: [] }
  }
  const doctor = { field: 'doctorId', id: doctorId }
  const isToday = date === today()
  const slots = slotStarts(weekday.ranges, availability.slotMinutes)
    .filter((time) => !isToday || toMinutes(time) > nowMinutes())
    .map((time) => ({
      time,
      available: !isBusy(doctor, date, time, addMinutes(time, availability.slotMinutes), ignoreId),
    }))
  return { date, off: false, slots }
}

export function scheduleWindow(doctorId, from, days, ignoreId) {
  const start = parseISODate(from)
  return Array.from({ length: days }, (_, offset) => {
    const date = toISODate(addDays(start, offset))
    if (daysBetween(today(), date) > db.settings.bookingWindowDays) {
      return { date, off: true, tooFar: true, slots: [] }
    }
    return slotsForDate(doctorId, date, ignoreId)
  })
}

export function nextAvailableSlot(doctorId) {
  for (const day of scheduleWindow(doctorId, today(), 14)) {
    const open = day.slots.find((slot) => slot.available)
    if (open) return { date: day.date, time: open.time }
  }
  return null
}

export function workingDays(doctorId) {
  const availability = db.availability[doctorId]
  if (!availability) return []
  return availability.weekly.filter((day) => day.enabled).map((day) => DAY_NAMES[day.day])
}

export function hasPatientClash(patientId, date, startTime, endTime, ignoreId) {
  return isBusy({ field: 'patientId', id: patientId }, date, startTime, endTime, ignoreId)
}
