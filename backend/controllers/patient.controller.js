import { Patient } from '../models/patient.model.js'
import { today } from '../utils/dates.js'
import { sendData } from '../utils/response.js'
import { DATE, text, validate } from '../utils/validation.js'
import { patientAccount } from '../utils/views.js'

async function ownProfile(user) {
  return (await Patient.findOne({ user: user._id })) ?? new Patient({ user: user._id })
}

export async function getMyProfile(req, res, next) {
  try {
    sendData(res, patientAccount(req.user, await ownProfile(req.user)))
  } catch (error) {
    next(error)
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const body = req.body ?? {}
    const firstName = text(body.firstName, 60)
    const lastName = text(body.lastName, 60)
    const dateOfBirth = typeof body.dateOfBirth === 'string' ? body.dateOfBirth : ''
    const gender = typeof body.gender === 'string' ? body.gender : ''
    validate({
      firstName: firstName ? null : 'First name is required',
      lastName: lastName ? null : 'Last name is required',
      dateOfBirth:
        !dateOfBirth || (DATE.test(dateOfBirth) && dateOfBirth < today()) ? null : 'Pick a past date',
      gender: ['', 'female', 'male'].includes(gender) ? null : 'Choose an option',
    })
    const profile = await ownProfile(req.user)
    req.user.set({ firstName, lastName, phone: text(body.phone, 30) })
    profile.set({ dateOfBirth, gender })
    await Promise.all([req.user.save(), profile.save()])
    sendData(res, patientAccount(req.user, profile))
  } catch (error) {
    next(error)
  }
}
