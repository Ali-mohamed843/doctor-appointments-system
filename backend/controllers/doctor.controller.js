import { Appointment } from '../models/appointment.model.js'
import { Doctor } from '../models/doctor.model.js'
import { User } from '../models/user.model.js'
import { AppError } from '../utils/app-error.js'
import { shiftDate, today } from '../utils/dates.js'
import { readDoctorProfile } from '../utils/doctor-profile.js'
import { findDoctors } from '../utils/doctor-search.js'
import { sendData } from '../utils/response.js'
import { findRangeProblem, SLOT_LENGTHS, slotStarts } from '../utils/schedule.js'
import {
  bookedVisits,
  isOnTimeOff,
  LOOKAHEAD_DAYS,
  nextOpenings,
  scheduleWindow,
  weekdayOf,
} from '../utils/scheduling.js'
import { getSettings } from '../utils/settings.js'
import { isDate, isId, queryValue, text, TIME } from '../utils/validation.js'
import { availabilityView, doctorAccount, doctorCard } from '../utils/views.js'

const UNAVAILABLE = 'This doctor is not available for booking.'

async function listedDoctor(doctorId) {
  if (!isId(doctorId)) throw new AppError(404, UNAVAILABLE)
  const [user, profile] = await Promise.all([
    User.findOne({ _id: doctorId, role: 'doctor', status: 'active' }).lean(),
    Doctor.findOne({ user: doctorId }).populate('specialty').lean(),
  ])
  if (!user || !profile) throw new AppError(404, UNAVAILABLE)
  return { user, profile }
}

async function ownProfile(user) {
  const profile = await Doctor.findOne({ user: user._id }).populate('specialty')
  if (!profile) throw new AppError(404, 'Doctor profile not found.')
  return profile
}

export async function listDoctors(req, res, next) {
  try {
    sendData(res, await findDoctors(req.query))
  } catch (error) {
    next(error)
  }
}

export async function getDoctor(req, res, next) {
  try {
    const { doctorId } = req.params
    const [{ user, profile }, nextOpening] = await Promise.all([
      listedDoctor(doctorId),
      isId(doctorId) && nextOpenings([doctorId]),
    ])
    sendData(res, doctorCard(user, profile, nextOpening))
  } catch (error) {
    next(error)
  }
}

export async function getDoctorSlots(req, res, next) {
  try {
    const { doctorId } = req.params
    const requested = queryValue(req.query.from)
    const from = isDate(requested) && requested > today() ? requested : today()
    const days = Math.min(Math.max(Number(req.query.days) || 7, 1), LOOKAHEAD_DAYS)
    const ignoreId = queryValue(req.query.ignore)
    const [{ profile }, visitsOn, { bookingWindowDays }] = await Promise.all([
      listedDoctor(doctorId),
      isId(doctorId) &&
        bookedVisits({
          doctorIds: [doctorId],
          from,
          to: shiftDate(from, days - 1),
          ignore: isId(ignoreId) && { _id: ignoreId, patient: req.user._id },
        }),
      getSettings(),
    ])
    sendData(res, {
      slotMinutes: profile.availability.slotMinutes,
      bookingWindowDays,
      days: scheduleWindow({
        availability: profile.availability,
        from,
        days,
        lastDate: shiftDate(today(), bookingWindowDays),
        visitsOn: (date) => visitsOn(doctorId, date),
      }),
    })
  } catch (error) {
    next(error)
  }
}

export async function getMyProfile(req, res, next) {
  try {
    sendData(res, doctorAccount(req.user, await ownProfile(req.user)))
  } catch (error) {
    next(error)
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const { user: userFields, profile: profileFields } = await readDoctorProfile(req.body)
    const profile = await ownProfile(req.user)
    delete profileFields.licenseNumber
    req.user.set(userFields)
    profile.set(profileFields)
    await Promise.all([req.user.save(), profile.save()])
    await profile.populate('specialty')
    sendData(res, doctorAccount(req.user, profile))
  } catch (error) {
    next(error)
  }
}

export async function getMyAvailability(req, res, next) {
  try {
    sendData(res, availabilityView((await ownProfile(req.user)).availability))
  } catch (error) {
    next(error)
  }
}

function readAvailability(body = {}) {
  const slotMinutes = Number(body.slotMinutes)
  if (!SLOT_LENGTHS.includes(slotMinutes)) throw new AppError(400, 'Choose a visit length.')
  const weekly = Array.isArray(body.weekly) ? body.weekly : []
  const days = new Set(weekly.map((day) => day?.day))
  if (weekly.length !== 7 || days.size !== 7 || ![0, 1, 2, 3, 4, 5, 6].every((day) => days.has(day))) {
    throw new AppError(400, 'Send all seven days.')
  }
  const cleanWeek = weekly
    .map((day) => {
      const ranges = Array.isArray(day.ranges) ? day.ranges : []
      if (ranges.length > 6) throw new AppError(400, 'Use at most six time ranges a day.')
      if (ranges.some((range) => !TIME.test(range?.start) || !TIME.test(range?.end))) {
        throw new AppError(400, 'Use HH:MM times.')
      }
      const enabled = day.enabled === true
      if (enabled && !ranges.length) throw new AppError(400, 'Add hours to every available day.')
      const problem = findRangeProblem(ranges)
      if (problem) throw new AppError(400, problem)
      return { day: day.day, enabled, ranges: ranges.map(({ start, end }) => ({ start, end })) }
    })
    .sort((a, b) => a.day - b.day)
  const timeOff = Array.isArray(body.timeOff) ? body.timeOff : []
  if (timeOff.length > 50) throw new AppError(400, 'Use at most 50 time off periods.')
  const cleanTimeOff = timeOff.map((period) => {
    const label = text(period?.label, 60)
    if (!label || !isDate(period?.from) || !isDate(period?.to) || period.to < period.from) {
      throw new AppError(400, 'Each time off needs a name and a valid date range.')
    }
    return { ...(isId(period.id) && { _id: period.id }), label, from: period.from, to: period.to }
  })
  return { slotMinutes, weekly: cleanWeek, timeOff: cleanTimeOff }
}

export async function updateMyAvailability(req, res, next) {
  try {
    const availability = readAvailability(req.body)
    const profile = await ownProfile(req.user)
    profile.availability = availability
    await profile.save()
    sendData(res, availabilityView(profile.availability))
  } catch (error) {
    next(error)
  }
}

export async function getMyStats(req, res, next) {
  try {
    const doctor = req.user._id
    const profile = await ownProfile(req.user)
    const now = today()
    const weekEnd = shiftDate(now, 6)
    const [todays, pending, weekBooked, completed] = await Promise.all([
      Appointment.find({ doctor, date: now, status: { $ne: 'cancelled' } })
        .select('startTime status')
        .lean(),
      Appointment.countDocuments({ doctor, status: 'pending', date: { $gte: now } }),
      Appointment.countDocuments({
        doctor,
        date: { $gte: now, $lte: weekEnd },
        status: { $in: ['pending', 'confirmed', 'completed'] },
      }),
      Appointment.countDocuments({ doctor, status: 'completed' }),
    ])
    const nextToday = todays
      .filter((item) => ['pending', 'confirmed'].includes(item.status))
      .map((item) => item.startTime)
      .sort()[0]
    const { availability } = profile
    const weekCapacity = Array.from({ length: 7 }, (_, offset) => shiftDate(now, offset)).reduce(
      (total, date) => {
        const weekday = weekdayOf(availability, date)
        if (!weekday?.enabled || isOnTimeOff(availability, date)) return total
        return total + slotStarts(weekday.ranges, availability.slotMinutes).length
      },
      0,
    )
    sendData(res, {
      today: todays.length,
      nextToday: nextToday ?? null,
      pending,
      weekBooked,
      weekCapacity,
      completed,
    })
  } catch (error) {
    next(error)
  }
}
