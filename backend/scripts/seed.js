import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { SEED_PASSWORD } from '../config/env.js'
import { connectToDatabase, disconnectFromDatabase } from '../database/mongodb.js'
import { ACTIVE_STATUSES, Appointment } from '../models/appointment.model.js'
import { Doctor } from '../models/doctor.model.js'
import { Patient } from '../models/patient.model.js'
import { Setting } from '../models/setting.model.js'
import { Specialty } from '../models/specialty.model.js'
import { Token } from '../models/token.model.js'
import { User } from '../models/user.model.js'
import { databaseTarget } from '../utils/database-target.js'
import { addDays, shiftDate, today } from '../utils/dates.js'
import { ADMIN, APPOINTMENTS, DOCTORS, PATIENTS, SPECIALTIES } from './seed-data.js'

const MODELS = [User, Doctor, Patient, Specialty, Appointment, Setting, Token]

function stamp(offset) {
  return addDays(new Date(), offset)
}

function account(person, role, password) {
  return {
    _id: new mongoose.Types.ObjectId(),
    role,
    firstName: person.firstName,
    lastName: person.lastName,
    email: person.email,
    password,
    status: person.status ?? 'active',
    emailVerified: true,
    phone: role === 'admin' ? '' : role === 'doctor' ? '+20 100 000 0000' : '+20 111 000 0000',
    createdAt: stamp(person.joined),
    updatedAt: stamp(person.joined),
  }
}

export async function seedDemoData() {
  await Promise.all(MODELS.map((model) => model.deleteMany({})))
  await Promise.all(MODELS.map((model) => model.syncIndexes()))

  const password = await bcrypt.hash(SEED_PASSWORD, 12)
  const now = today()

  const specialties = await Specialty.insertMany(
    SPECIALTIES.map(({ name, description }) => ({ name, description })),
  )
  const specialtyId = Object.fromEntries(SPECIALTIES.map((item, index) => [item.key, specialties[index]._id]))

  const doctorUsers = DOCTORS.map((doctor) => ({
    key: doctor.key,
    user: account(doctor, 'doctor', password),
  }))
  const patientUsers = PATIENTS.map((patient) => ({
    key: patient.key,
    user: account(patient, 'patient', password),
  }))
  await User.insertMany(
    [
      account(ADMIN, 'admin', password),
      ...doctorUsers.map((item) => item.user),
      ...patientUsers.map((item) => item.user),
    ],
    { timestamps: false },
  )
  const userId = Object.fromEntries(
    [...doctorUsers, ...patientUsers].map((item) => [item.key, item.user._id]),
  )

  await Doctor.insertMany(
    DOCTORS.map((doctor) => ({
      user: userId[doctor.key],
      specialty: specialtyId[doctor.specialty],
      licenseNumber: `EG-${doctor.key.length}${doctor.experienceYears}0421`,
      bio: doctor.bio,
      experienceYears: doctor.experienceYears,
      fee: doctor.fee,
      rating: doctor.rating,
      clinicName: doctor.clinicName,
      location: doctor.location,
      availability: {
        slotMinutes: 30,
        weekly: doctor.week,
        timeOff: doctor.timeOff.map((period) => ({
          label: period.label,
          from: shiftDate(now, period.from),
          to: shiftDate(now, period.to),
        })),
      },
    })),
  )
  await Patient.insertMany(
    PATIENTS.map((patient) => ({ user: userId[patient.key], dateOfBirth: '1996-04-18', gender: 'male' })),
  )
  await Appointment.insertMany(
    APPOINTMENTS.map(([doctor, patient, offset, startTime, endTime, status, extra]) => ({
      doctor: userId[doctor],
      patient: userId[patient],
      date: shiftDate(now, offset),
      startTime,
      endTime,
      status,
      reason: '',
      doctorNote: '',
      cancelledBy: null,
      active: ACTIVE_STATUSES.includes(status),
      createdAt: stamp(Math.min(offset, 0) - 3),
      updatedAt: stamp(Math.min(offset, 0) - 3),
      ...extra,
    })),
    { timestamps: false },
  )
  await Setting.create({ key: 'global' })
  return specialties.length
}

export async function ensureResetAllowed(options) {
  const [users, appointments, specialties] = await Promise.all(
    [User, Appointment, Specialty].map((model) => model.countDocuments()),
  )
  if (!users && !appointments && !specialties) return
  const target = databaseTarget()
  if (options.includes(`--reset=${target}`)) return
  throw new Error(
    [
      `Stopped, nothing was changed. ${target} already holds ${users} users and ${appointments} appointments.`,
      'Seeding deletes all of them for good and loads demo data instead.',
      'To add an admin without deleting anything, run: npm run create-admin',
      `To delete everything anyway, run: npm run seed -- --reset=${target}`,
    ].join('\n'),
  )
}

async function seed() {
  if (!SEED_PASSWORD) throw new Error('SEED_PASSWORD is missing. Add it to backend/.env')
  await connectToDatabase()
  await ensureResetAllowed(process.argv.slice(2))
  const specialtyCount = await seedDemoData()
  console.log(
    `Seeded ${specialtyCount} specialties, ${DOCTORS.length} doctors, ${PATIENTS.length} patients and ${APPOINTMENTS.length} appointments.`,
  )
  console.log('Demo logins: patient@careslot.test, doctor@careslot.test, admin@careslot.test')
}

if (import.meta.main) {
  seed()
    .catch((error) => {
      console.error(error.message)
      process.exitCode = 1
    })
    .finally(() => disconnectFromDatabase())
}
