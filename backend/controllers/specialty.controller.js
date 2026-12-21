import { Doctor } from '../models/doctor.model.js'
import { Specialty } from '../models/specialty.model.js'
import { User } from '../models/user.model.js'
import { AppError, notFound } from '../utils/app-error.js'
import { sendData } from '../utils/response.js'
import { isId, text, validate } from '../utils/validation.js'

async function doctorCounts() {
  const activeDoctors = await User.find({ role: 'doctor', status: 'active' }).distinct('_id')
  const rows = await Doctor.aggregate([
    { $match: { user: { $in: activeDoctors } } },
    { $group: { _id: '$specialty', count: { $sum: 1 } } },
  ])
  return new Map(rows.map((row) => [String(row._id), row.count]))
}

function present(specialty, counts) {
  const id = String(specialty._id)
  return { id, name: specialty.name, description: specialty.description, doctorCount: counts.get(id) ?? 0 }
}

async function readSpecialty(body = {}, id) {
  const name = text(body.name, 60)
  validate({ name: name.length >= 2 ? null : 'Name must be at least 2 characters' })
  const duplicate = await Specialty.findOne({ name, ...(id && { _id: { $ne: id } }) })
    .collation({ locale: 'en', strength: 2 })
    .lean()
  if (duplicate)
    throw new AppError(409, 'That specialty already exists.', { errors: { name: 'Already exists' } })
  return { name, description: text(body.description, 120) }
}

async function findSpecialty(id) {
  if (!isId(id)) throw notFound('Specialty')
  const specialty = await Specialty.findById(id)
  if (!specialty) throw notFound('Specialty')
  return specialty
}

export async function listSpecialties(req, res, next) {
  try {
    const [specialties, counts] = await Promise.all([
      Specialty.find().collation({ locale: 'en' }).sort({ name: 1 }).lean(),
      doctorCounts(),
    ])
    sendData(
      res,
      specialties.map((specialty) => present(specialty, counts)),
    )
  } catch (error) {
    next(error)
  }
}

export async function createSpecialty(req, res, next) {
  try {
    const specialty = await Specialty.create(await readSpecialty(req.body))
    sendData(res, present(specialty, new Map()), 201)
  } catch (error) {
    next(error)
  }
}

export async function updateSpecialty(req, res, next) {
  try {
    const specialty = await findSpecialty(req.params.id)
    specialty.set(await readSpecialty(req.body, specialty._id))
    await specialty.save()
    sendData(res, present(specialty, await doctorCounts()))
  } catch (error) {
    next(error)
  }
}

export async function deleteSpecialty(req, res, next) {
  try {
    const specialty = await findSpecialty(req.params.id)
    if (await Doctor.exists({ specialty: specialty._id })) {
      throw new AppError(409, 'Move its doctors to another specialty before deleting it.')
    }
    await specialty.deleteOne()
    sendData(res, { id: String(specialty._id) })
  } catch (error) {
    next(error)
  }
}
