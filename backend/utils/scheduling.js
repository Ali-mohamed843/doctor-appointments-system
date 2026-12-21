import { Appointment } from '../models/appointment.model.js'
import { nowMinutes, parseISODate, shiftDate, today } from './dates.js'
import { DAY_NAMES, slotStarts, toMinutes } from './schedule.js'

const EMPTY = new Set()

export function isOnTimeOff(availability, date) {
  return availability.timeOff.some((period) => date >= period.from && date <= period.to)
}

export function weekdayOf(availability, date) {
  return availability.weekly.find((entry) => entry.day === parseISODate(date).getDay())
}

export function daySlots(availability, date, taken = EMPTY) {
  const weekday = weekdayOf(availability, date)
  if (!weekday?.enabled || isOnTimeOff(availability, date)) return { date, off: true, slots: [] }
  const isToday = date === today()
  const current = nowMinutes()
  const slots = slotStarts(weekday.ranges, availability.slotMinutes)
    .filter((time) => !isToday || toMinutes(time) > current)
    .map((time) => ({ time, available: !taken.has(time) }))
  return { date, off: false, slots }
}

export async function bookedTimes({ doctorIds, from, to, ignoreId }) {
  const filter = { doctor: { $in: doctorIds }, date: { $gte: from, $lte: to }, active: true }
  if (ignoreId) filter._id = { $ne: ignoreId }
  const rows = await Appointment.find(filter).select('doctor date startTime').lean()
  const taken = new Map()
  for (const row of rows) {
    const key = `${row.doctor}|${row.date}`
    if (!taken.has(key)) taken.set(key, new Set())
    taken.get(key).add(row.startTime)
  }
  return (doctorId, date) => taken.get(`${doctorId}|${date}`) ?? EMPTY
}

export function scheduleWindow(availability, from, days, takenOn) {
  return Array.from({ length: days }, (_, offset) => {
    const date = shiftDate(from, offset)
    return daySlots(availability, date, takenOn(date))
  })
}

export function nextAvailableSlot(availability, takenOn, days = 14) {
  for (const day of scheduleWindow(availability, today(), days, takenOn)) {
    const open = day.slots.find((slot) => slot.available)
    if (open) return { date: day.date, time: open.time }
  }
  return null
}

export function workingDays(availability) {
  return availability.weekly.filter((day) => day.enabled).map((day) => DAY_NAMES[day.day])
}
