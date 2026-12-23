import { Appointment } from '../models/appointment.model.js'
import { nowMinutes, parseISODate, shiftDate, today } from './dates.js'
import { addMinutes, DAY_NAMES, slotStarts, toMinutes } from './schedule.js'
import { getSettings } from './settings.js'

export const LOOKAHEAD_DAYS = 14

export function overlaps(visits, startTime, endTime) {
  return visits.some((visit) => visit.startTime < endTime && visit.endTime > startTime)
}

export function isOnTimeOff(availability, date) {
  return availability.timeOff.some((period) => date >= period.from && date <= period.to)
}

export function weekdayOf(availability, date) {
  return availability.weekly.find((entry) => entry.day === parseISODate(date).getDay())
}

export function daySlots(availability, date, visits = []) {
  const weekday = weekdayOf(availability, date)
  if (!weekday?.enabled || isOnTimeOff(availability, date)) return { date, off: true, slots: [] }
  const isToday = date === today()
  const current = nowMinutes()
  const slots = slotStarts(weekday.ranges, availability.slotMinutes)
    .filter((time) => !isToday || toMinutes(time) > current)
    .map((time) => ({ time, available: !overlaps(visits, time, addMinutes(time, availability.slotMinutes)) }))
  return { date, off: false, slots }
}

export async function bookedVisits({ doctorIds, from, to, ignore }) {
  const filter = { doctor: { $in: doctorIds }, date: { $gte: from, $lte: to }, active: true }
  if (ignore) filter.$nor = [ignore]
  const rows = await Appointment.find(filter).select('doctor date startTime endTime').lean()
  const visits = new Map()
  for (const row of rows) {
    const key = `${row.doctor}|${row.date}`
    if (!visits.has(key)) visits.set(key, [])
    visits.get(key).push(row)
  }
  return (doctorId, date) => visits.get(`${doctorId}|${date}`) ?? []
}

export async function nextOpenings(doctorIds) {
  const from = today()
  const [{ bookingWindowDays }, visitsOn] = await Promise.all([
    getSettings(),
    bookedVisits({ doctorIds, from, to: shiftDate(from, LOOKAHEAD_DAYS - 1) }),
  ])
  const days = Math.min(LOOKAHEAD_DAYS, bookingWindowDays + 1)
  return ({ user, availability }) => nextAvailableSlot(availability, days, (date) => visitsOn(user, date))
}

export function scheduleWindow({ availability, from, days, lastDate, visitsOn }) {
  return Array.from({ length: days }, (_, offset) => {
    const date = shiftDate(from, offset)
    if (date > lastDate) return { date, off: true, tooFar: true, slots: [] }
    return daySlots(availability, date, visitsOn(date))
  })
}

function nextAvailableSlot(availability, days, visitsOn) {
  const from = today()
  for (let offset = 0; offset < days; offset += 1) {
    const date = shiftDate(from, offset)
    const open = daySlots(availability, date, visitsOn(date)).slots.find((slot) => slot.available)
    if (open) return { date, time: open.time }
  }
  return null
}

export function workingDays(availability) {
  return availability.weekly.filter((day) => day.enabled).map((day) => DAY_NAMES[day.day])
}
