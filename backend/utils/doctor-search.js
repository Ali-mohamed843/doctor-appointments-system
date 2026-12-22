import mongoose from 'mongoose'
import { Doctor } from '../models/doctor.model.js'
import { User } from '../models/user.model.js'
import { shiftDate, today } from './dates.js'
import { fetchPage, paginate } from './pagination.js'
import { LOOKAHEAD_DAYS, lookahead, nextAvailableSlot } from './scheduling.js'
import { escapeRegex, isId, queryValue } from './validation.js'
import { doctorCard } from './views.js'

const DOCTOR_SORTS = { rating: { rating: -1, _id: 1 }, fee: { fee: 1, _id: 1 } }
const NO_OPENING = '~'

function numberParam(value) {
  const raw = queryValue(value)
  const number = Number(raw)
  return raw && Number.isFinite(number) && number >= 0 ? number : null
}

async function doctorMatch(query) {
  const specialty = queryValue(query.specialty)
  const search = queryValue(query.q).slice(0, 80)
  if (specialty && !isId(specialty)) return { user: { $in: [] } }
  const account = { role: 'doctor', status: 'active' }
  if (search) {
    account.$expr = {
      $regexMatch: {
        input: { $concat: ['$firstName', ' ', '$lastName'] },
        regex: escapeRegex(search),
        options: 'i',
      },
    }
  }
  const users = await User.find(account).select('_id').lean()
  return {
    user: { $in: users.map((user) => user._id) },
    ...(specialty && { specialty: new mongoose.Types.ObjectId(specialty) }),
  }
}

async function feeRange(match) {
  const [range] = await Doctor.aggregate([
    { $match: match },
    { $group: { _id: null, min: { $min: '$fee' }, max: { $max: '$fee' } } },
  ])
  return { min: range?.min ?? 0, max: range?.max ?? 0 }
}

function doctorsPageFromDatabase(query, filter, sort) {
  return fetchPage(query, {
    count: () => Doctor.countDocuments(filter),
    find: (skip, limit) => Doctor.find(filter).sort(sort).skip(skip).limit(limit).select('user').lean(),
  })
}

async function doctorsPageByOpening(query, filter, sort, freeWithin) {
  const candidates = await Doctor.find(filter)
    .sort(sort ?? { _id: 1 })
    .select('user availability')
    .lean()
  const takenOn = await lookahead(candidates.map((profile) => profile.user))
  const lastDate = freeWithin && shiftDate(today(), Math.min(Math.ceil(freeWithin), LOOKAHEAD_DAYS) - 1)
  const open = candidates
    .map((profile) => {
      const next = nextAvailableSlot(profile.availability, (date) => takenOn(profile.user, date))
      return {
        user: profile.user,
        date: next?.date ?? NO_OPENING,
        opening: next ? `${next.date} ${next.time}` : NO_OPENING,
      }
    })
    .filter((row) => !lastDate || row.date <= lastDate)
  if (!sort) open.sort((a, b) => (a.opening < b.opening ? -1 : a.opening > b.opening ? 1 : 0))
  const paging = paginate(query, open.length)
  const start = (paging.page - 1) * paging.pageSize
  return { rows: open.slice(start, start + paging.pageSize), paging }
}

async function doctorCards(rows) {
  const ids = rows.map((row) => row.user)
  const [users, profiles, takenOn] = await Promise.all([
    User.find({ _id: { $in: ids } }).lean(),
    Doctor.find({ user: { $in: ids } })
      .populate('specialty')
      .lean(),
    lookahead(ids),
  ])
  const userById = new Map(users.map((user) => [String(user._id), user]))
  const profileByUser = new Map(profiles.map((profile) => [String(profile.user), profile]))
  return ids
    .map(String)
    .filter((id) => userById.has(id) && profileByUser.has(id))
    .map((id) => doctorCard(userById.get(id), profileByUser.get(id), takenOn))
}

export async function findDoctors(query) {
  const maxFee = numberParam(query.maxFee)
  const minRating = numberParam(query.minRating)
  const freeWithin = numberParam(query.freeWithin)
  const sortName = queryValue(query.sort)
  const sort = Object.hasOwn(DOCTOR_SORTS, sortName) ? DOCTOR_SORTS[sortName] : null
  const match = await doctorMatch(query)
  const filter = {
    ...match,
    ...(maxFee !== null && { fee: { $lte: maxFee } }),
    ...(minRating && { rating: { $gte: minRating } }),
  }
  const [{ rows, paging }, fees] = await Promise.all([
    sort && !freeWithin
      ? doctorsPageFromDatabase(query, filter, sort)
      : doctorsPageByOpening(query, filter, sort, freeWithin),
    feeRange(match),
  ])
  return { items: await doctorCards(rows), ...paging, fees }
}
