import { Appointment } from '../models/appointment.model.js'
import { Doctor } from '../models/doctor.model.js'
import { User } from '../models/user.model.js'
import { AppError } from '../utils/app-error.js'
import { shiftDate, today } from '../utils/dates.js'
import { readDoctorProfile } from '../utils/doctor-profile.js'
import { sendData } from '../utils/response.js'
import { findRangeProblem, SLOT_LENGTHS, slotStarts } from '../utils/schedule.js'
import { bookedTimes, isOnTimeOff, scheduleWindow, weekdayOf } from '../utils/scheduling.js'
import { getSettings } from '../utils/settings.js'
import { DATE, isId, queryValue, text, TIME } from '../utils/validation.js'
import { availabilityView, doctorAccount, doctorCard } from '../utils/views.js'

const LOOKAHEAD_DAYS = 14
const UNAVAILABLE = 'This doctor is not available for booking.'

async function listedDoctor(doctorId) {
  if (!isId(doctorId)) throw new AppError(404, UNAVAILABLE)
  const user = await User.findOne({ _id: doctorId, role: 'doctor', status: 'active' }).lean()
  const profile = user && (await Doctor.findOne({ user: user._id }).populate('specialty').lean())
  if (!profile) throw new AppError(404, UNAVAILABLE)
  return { user, profile }
}

async function ownProfile(user) {
  const profile = await Doctor.findOne({ user: user._id }).populate('specialty')
  if (!profile) throw new AppError(404, 'Doctor profile not found.')
  return profile
}

function lookahead(doctorIds) {
  const from = today()
  return bookedTimes({ doctorIds, from, to: shiftDate(from, LOOKAHEAD_DAYS - 1) })
}

function byNextAvailable(a, b) {
  const left = a.nextAvailable ? `${a.nextAvailable.date} ${a.nextAvailable.time}` : '~'
  const right = b.nextAvailable ? `${b.nextAvailable.date} ${b.nextAvailable.time}` : '~'
  return left.localeCompare(right)
}

export async function listDoctors(req, res, next) {
  try {
    const specialty = queryValue(req.query.specialty)
    const search = queryValue(req.query.q).toLowerCase()
    const users = await User.find({ role: 'doctor', status: 'active' }).lean()
    const profileFilter = { user: { $in: users.map((user) => user._id) } }
    if (specialty) {
      if (!isId(specialty)) return sendData(res, [])
      profileFilter.specialty = specialty
    }
    const profiles = await Doctor.find(profileFilter).populate('specialty').lean()
    const userById = new Map(users.map((user) => [String(user._id), user]))
    const matching = profiles.filter((profile) => {
      const user = userById.get(String(profile.user))
      return `${user.firstName} ${user.lastName}`.toLowerCase().includes(search)
    })
    const takenOn = await lookahead(matching.map((profile) => profile.user))
    const cards = matching
      .map((profile) => doctorCard(userById.get(String(profile.user)), profile, takenOn))
      .sort(byNextAvailable)
    sendData(res, cards)
  } catch (error) {
    next(error)
  }
}

export async function getDoctor(req, res, next) {
  try {
    const { user, profile } = await listedDoctor(req.params.doctorId)
    sendData(res, doctorCard(user, profile, await lookahead([user._id])))
  } catch (error) {
    next(error)
  }
}

export async function getDoctorSlots(req, res, next) {
  try {
    const { user, profile } = await listedDoctor(req.params.doctorId)
    const requested = queryValue(req.query.from)
    const from = DATE.test(requested) && requested > today() ? requested : today()
    const days = Math.min(Math.max(Number(req.query.days) || 7, 1), LOOKAHEAD_DAYS)
    const ignore = queryValue(req.query.ignore)
    const ignoreId =
      isId(ignore) && (await Appointment.exists({ _id: ignore, patient: req.user._id })) ? ignore : undefined
    const takenOn = await bookedTimes({
      doctorIds: [user._id],
      from,
      to: shiftDate(from, days - 1),
      ignoreId,
    })
    const { bookingWindowDays } = await getSettings()
    sendData(res, {
      slotMinutes: profile.availability.slotMinutes,
      bookingWindowDays,
      days: scheduleWindow(profile.availability, from, days, (date) => takenOn(String(user._id), date)),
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
    if (!label || !DATE.test(period?.from) || !DATE.test(period?.to) || period.to < period.from) {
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
