import { addDays, parseISODate, toISODate, today } from '@/lib/dates'
import { DAY_NAMES, slotStarts, toMinutes } from '@/lib/schedule'
import { db } from './db'

const ACTIVE = new Set(['pending', 'confirmed'])

export function isOnTimeOff(availability, date) {
  return availability.timeOff.some((period) => date >= period.from && date <= period.to)
}

export function bookedTimes(doctorId, date, ignoreId) {
  return new Set(
    db.appointments
      .filter(
        (item) =>
          item.doctorId === doctorId && item.date === date && ACTIVE.has(item.status) && item.id !== ignoreId,
      )
      .map((item) => item.startTime),
  )
}

function nowMinutes() {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

export function slotsForDate(doctorId, date, ignoreId) {
  const availability = db.availability[doctorId]
  const weekday = availability?.weekly.find((entry) => entry.day === parseISODate(date).getDay())
  if (!availability || !weekday?.enabled || isOnTimeOff(availability, date)) {
    return { date, off: true, slots: [] }
  }
  const taken = bookedTimes(doctorId, date, ignoreId)
  const isToday = date === today()
  const slots = slotStarts(weekday.ranges, availability.slotMinutes)
    .filter((time) => !isToday || toMinutes(time) > nowMinutes())
    .map((time) => ({ time, available: !taken.has(time) }))
  return { date, off: false, slots }
}

export function scheduleWindow(doctorId, from, days, ignoreId) {
  const start = parseISODate(from)
  return Array.from({ length: days }, (_, offset) =>
    slotsForDate(doctorId, toISODate(addDays(start, offset)), ignoreId),
  )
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

export function hasPatientClash(patientId, date, startTime, ignoreId) {
  return db.appointments.some(
    (item) =>
      item.patientId === patientId &&
      item.date === date &&
      item.startTime === startTime &&
      ACTIVE.has(item.status) &&
      item.id !== ignoreId,
  )
}
