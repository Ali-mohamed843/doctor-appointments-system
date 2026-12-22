import { ACTIVE_STATUSES, Appointment, APPOINTMENT_STATUSES } from '../models/appointment.model.js'
import { Doctor } from '../models/doctor.model.js'
import { Patient } from '../models/patient.model.js'
import { Token } from '../models/token.model.js'
import { User } from '../models/user.model.js'
import { sendPasswordSetup } from '../utils/account-links.js'
import { AppError, notFound } from '../utils/app-error.js'
import { shiftDate, today } from '../utils/dates.js'
import { readDoctorProfile } from '../utils/doctor-profile.js'
import { sendDoctorApprovedEmail } from '../utils/email.js'
import { fetchPage } from '../utils/pagination.js'
import { sendData } from '../utils/response.js'
import { getSettings } from '../utils/settings.js'
import { EMAIL, escapeRegex, isId, normalizeEmail, queryValue, validate } from '../utils/validation.js'
import { doctorAccount, publicUser } from '../utils/views.js'

const ADMIN_CREATED_LINK_HOURS = 72
const WEEK_DAYS = 7

async function adminRows(users) {
  const doctorIds = users.filter((user) => user.role === 'doctor').map((user) => user._id)
  const patientIds = users.filter((user) => user.role === 'patient').map((user) => user._id)
  const [profiles, upcoming] = await Promise.all([
    Doctor.find({ user: { $in: doctorIds } })
      .select('user specialty')
      .populate('specialty', 'name')
      .lean(),
    Appointment.aggregate([
      { $match: { patient: { $in: patientIds }, date: { $gte: today() }, active: true } },
      { $group: { _id: '$patient', count: { $sum: 1 } } },
    ]),
  ])
  const specialtyByDoctor = new Map(
    profiles.map((profile) => [String(profile.user), profile.specialty?.name]),
  )
  const upcomingByPatient = new Map(upcoming.map((row) => [String(row._id), row.count]))
  return users.map((user) => {
    const id = String(user._id)
    const detail =
      user.role === 'doctor'
        ? (specialtyByDoctor.get(id) ?? 'No specialty')
        : user.role === 'patient'
          ? `${upcomingByPatient.get(id) ?? 0} upcoming`
          : 'Full access'
    return { ...publicUser(user), detail }
  })
}

async function adminRow(user) {
  const [row] = await adminRows([user])
  return row
}

async function findManagedUser(id) {
  if (!isId(id)) throw notFound('User')
  const user = await User.findById(id).select('+tokenVersion')
  if (!user) throw notFound('User')
  if (user.role === 'admin') throw new AppError(403, 'Admin accounts cannot be changed here.')
  return user
}

async function findDoctorUser(id) {
  if (!isId(id)) throw notFound('Doctor')
  const user = await User.findOne({ _id: id, role: 'doctor' })
  if (!user) throw notFound('Doctor')
  return user
}

async function weekAhead(from) {
  const days = Array.from({ length: WEEK_DAYS }, (_, index) => shiftDate(from, index))
  const rows = await Appointment.aggregate([
    { $match: { date: { $gte: days[0], $lte: days.at(-1) }, active: true } },
    { $group: { _id: { date: '$date', status: '$status' }, count: { $sum: 1 } } },
  ])
  const counts = new Map(rows.map(({ _id, count }) => [`${_id.date} ${_id.status}`, count]))
  return days.map((date) => ({
    date,
    ...Object.fromEntries(ACTIVE_STATUSES.map((status) => [status, counts.get(`${date} ${status}`) ?? 0])),
  }))
}

export async function getStats(req, res, next) {
  try {
    const now = today()
    const month = now.slice(0, 7)
    const [patients, doctors, pendingApprovals, monthly, week] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'doctor', status: { $ne: 'pending' } }),
      User.countDocuments({ role: 'doctor', status: 'pending' }),
      Appointment.aggregate([
        { $match: { date: { $gte: `${month}-01`, $lte: `${month}-31` } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      weekAhead(now),
    ])
    const counts = new Map(monthly.map((row) => [row._id, row.count]))
    const byStatus = Object.fromEntries(
      APPOINTMENT_STATUSES.map((status) => [status, counts.get(status) ?? 0]),
    )
    sendData(res, {
      patients,
      doctors,
      pendingApprovals,
      month,
      monthAppointments: Object.values(byStatus).reduce((total, count) => total + count, 0),
      byStatus,
      week,
    })
  } catch (error) {
    next(error)
  }
}

export async function listUsers(req, res, next) {
  try {
    const role = queryValue(req.query.role)
    const status = queryValue(req.query.status)
    const search = queryValue(req.query.q).slice(0, 80)
    const filter = { role: ['patient', 'doctor'].includes(role) ? role : { $ne: 'admin' } }
    if (['active', 'pending', 'blocked'].includes(status)) filter.status = status
    if (search) {
      filter.$expr = {
        $regexMatch: {
          input: { $concat: ['$firstName', ' ', '$lastName', ' ', '$email'] },
          regex: escapeRegex(search),
          options: 'i',
        },
      }
    }
    const { rows, paging } = await fetchPage(req.query, {
      count: () => User.countDocuments(filter),
      find: (skip, limit) =>
        User.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    })
    sendData(res, { items: await adminRows(rows), ...paging })
  } catch (error) {
    next(error)
  }
}

export async function setUserStatus(req, res, next) {
  try {
    const user = await findManagedUser(req.params.id)
    const { status } = req.body ?? {}
    if (!['active', 'blocked'].includes(status)) throw new AppError(400, 'Status must be active or blocked.')
    const approvedDoctor = user.status === 'pending' && status === 'active' && user.role === 'doctor'
    user.status = status
    if (status === 'blocked') user.tokenVersion += 1
    await user.save()
    if (approvedDoctor) await sendDoctorApprovedEmail(user)
    sendData(res, await adminRow(user))
  } catch (error) {
    next(error)
  }
}

export async function deleteUser(req, res, next) {
  try {
    const user = await findManagedUser(req.params.id)
    const hasActive = await Appointment.exists({
      $or: [{ doctor: user._id }, { patient: user._id }],
      date: { $gte: today() },
      active: true,
    })
    if (hasActive) throw new AppError(409, 'This user has upcoming appointments. Block the account instead.')
    await Promise.all([
      Doctor.deleteOne({ user: user._id }),
      Patient.deleteOne({ user: user._id }),
      Token.deleteMany({ user: user._id }),
    ])
    await user.deleteOne()
    sendData(res, { id: String(user._id) })
  } catch (error) {
    next(error)
  }
}

export async function getDoctorAccount(req, res, next) {
  try {
    const user = await findDoctorUser(req.params.id)
    const profile = await Doctor.findOne({ user: user._id }).populate('specialty')
    sendData(res, doctorAccount(user, profile))
  } catch (error) {
    next(error)
  }
}

export async function createDoctor(req, res, next) {
  try {
    const email = normalizeEmail(req.body?.email)
    validate({ email: EMAIL.test(email) ? null : 'Enter a valid email' })
    const { user: userFields, profile: profileFields } = await readDoctorProfile(req.body)
    if (await User.exists({ email })) {
      throw new AppError(409, 'An account with this email already exists.', {
        errors: { email: 'Already registered' },
      })
    }
    const { defaultSlotMinutes } = await getSettings()
    const user = await User.create({ ...userFields, email, role: 'doctor', status: 'active' })
    try {
      await Doctor.create({
        ...profileFields,
        user: user._id,
        availability: { slotMinutes: defaultSlotMinutes },
      })
    } catch (error) {
      await User.deleteOne({ _id: user._id })
      throw error
    }
    await sendPasswordSetup(user, {
      subject: 'You have been added to CareSlot',
      title: 'Welcome to',
      accent: 'CareSlot.',
      lead: 'an admin created a doctor account for you. Choose a password to sign in.',
      hours: ADMIN_CREATED_LINK_HOURS,
    })
    sendData(res, await adminRow(user), 201)
  } catch (error) {
    next(error)
  }
}

export async function updateDoctor(req, res, next) {
  try {
    const user = await findDoctorUser(req.params.id)
    const { user: userFields, profile: profileFields } = await readDoctorProfile(req.body)
    const profile = await Doctor.findOne({ user: user._id })
    if (!profile) throw notFound('Doctor profile')
    user.set(userFields)
    profile.set(profileFields)
    await Promise.all([user.save(), profile.save()])
    sendData(res, await adminRow(user))
  } catch (error) {
    next(error)
  }
}
