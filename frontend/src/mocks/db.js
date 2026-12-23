import { addDays, parseISODate, toISODate, today } from '@/lib/dates'

const STORAGE_KEY = 'careslot-mock-db-v1'

export const DEMO_PASSWORD = 'Mock#Pass1234'

export const DEMO_ACCOUNTS = [
  { role: 'Patient', email: 'patient@careslot.test' },
  { role: 'Doctor', email: 'doctor@careslot.test' },
  { role: 'Admin', email: 'admin@careslot.test' },
]

const range = (start, end) => ({ start, end })

const STANDARD_WEEK = [
  { day: 0, enabled: true, ranges: [range('09:00', '13:00'), range('14:00', '17:00')] },
  { day: 1, enabled: true, ranges: [range('09:00', '13:00'), range('14:00', '17:00')] },
  { day: 2, enabled: true, ranges: [range('09:00', '13:00'), range('14:00', '17:00')] },
  { day: 3, enabled: true, ranges: [range('09:00', '13:00'), range('14:00', '17:00')] },
  { day: 4, enabled: true, ranges: [range('09:00', '13:00')] },
  { day: 5, enabled: false, ranges: [range('10:00', '13:00')] },
  { day: 6, enabled: true, ranges: [range('10:00', '14:00')] },
]

const NOUR_WEEK = [
  { day: 0, enabled: false, ranges: [range('09:00', '13:00')] },
  { day: 1, enabled: true, ranges: [range('09:00', '12:30'), range('13:30', '16:00')] },
  { day: 2, enabled: true, ranges: [range('09:00', '12:30'), range('13:30', '16:00')] },
  { day: 3, enabled: true, ranges: [range('09:00', '12:30'), range('13:30', '16:00')] },
  { day: 4, enabled: true, ranges: [range('09:00', '13:00')] },
  { day: 5, enabled: false, ranges: [range('10:00', '13:00')] },
  { day: 6, enabled: true, ranges: [range('10:00', '14:00')] },
]

const SPECIALTIES = [
  ['sp-cardiology', 'Cardiology', 'Heart & vessels'],
  ['sp-dermatology', 'Dermatology', 'Skin, hair & nails'],
  ['sp-pediatrics', 'Pediatrics', 'Kids & newborns'],
  ['sp-neurology', 'Neurology', 'Brain & nerves'],
  ['sp-dentistry', 'Dentistry', 'Teeth & gums'],
  ['sp-orthopedics', 'Orthopedics', 'Bones & joints'],
]

const DOCTORS = [
  {
    id: 'u-nour',
    firstName: 'Nour',
    lastName: 'Hassan',
    email: 'doctor@careslot.test',
    specialtyId: 'sp-cardiology',
    experienceYears: 12,
    fee: 450,
    rating: 4.9,
    clinicName: 'Cairo Heart Clinic',
    location: 'Nasr City, Cairo',
    bio: 'Preventive cardiology and heart-rhythm care. I take time to explain results and build plans you can actually follow.',
    week: NOUR_WEEK,
    joined: -294,
  },
  {
    id: 'u-omar',
    firstName: 'Omar',
    lastName: 'Farouk',
    email: 'omar.farouk@careslot.test',
    specialtyId: 'sp-dermatology',
    experienceYears: 8,
    fee: 400,
    rating: 4.8,
    clinicName: 'Clear Skin Center',
    location: 'Heliopolis, Cairo',
    bio: 'Acne, eczema and skin checks. Clear treatment plans you can follow at home.',
    joined: -260,
  },
  {
    id: 'u-laila',
    firstName: 'Laila',
    lastName: 'Mansour',
    email: 'laila.mansour@careslot.test',
    specialtyId: 'sp-pediatrics',
    experienceYears: 10,
    fee: 350,
    rating: 5,
    clinicName: 'Little Steps Clinic',
    location: 'Maadi, Cairo',
    bio: 'Newborn to teen care, vaccinations and growth checks in a kid-friendly clinic.',
    joined: -240,
  },
  {
    id: 'u-karim',
    firstName: 'Karim',
    lastName: 'Adel',
    email: 'karim.adel@careslot.test',
    specialtyId: 'sp-orthopedics',
    experienceYears: 15,
    fee: 500,
    rating: 4.7,
    clinicName: 'Motion Orthopedics',
    location: 'Sheikh Zayed, Giza',
    bio: 'Sports injuries, joint pain and recovery plans built around your routine.',
    joined: -200,
  },
  {
    id: 'u-salma',
    firstName: 'Salma',
    lastName: 'Youssef',
    email: 'salma.youssef@careslot.test',
    specialtyId: 'sp-neurology',
    experienceYears: 11,
    fee: 550,
    rating: 4.9,
    clinicName: 'NeuroCare',
    location: 'Dokki, Giza',
    bio: 'Headaches, migraines and nerve conditions, explained in plain language.',
    joined: -180,
  },
  {
    id: 'u-youssef',
    firstName: 'Youssef',
    lastName: 'Nabil',
    email: 'youssef.nabil@careslot.test',
    specialtyId: 'sp-dentistry',
    experienceYears: 7,
    fee: 300,
    rating: 4.8,
    clinicName: 'Smile Studio',
    location: 'New Cairo',
    bio: 'Check-ups, cleanings and gentle care for anxious patients.',
    joined: -150,
  },
  {
    id: 'u-khaled',
    firstName: 'Khaled',
    lastName: 'Rashad',
    email: 'k.rashad@careslot.test',
    specialtyId: 'sp-neurology',
    experienceYears: 6,
    fee: 450,
    rating: null,
    clinicName: 'Rashad Neurology',
    location: 'Zamalek, Cairo',
    bio: 'Epilepsy and sleep disorders.',
    status: 'pending',
    joined: -1,
  },
  {
    id: 'u-heba',
    firstName: 'Heba',
    lastName: 'Ezzat',
    email: 'heba.ezzat@careslot.test',
    specialtyId: 'sp-dermatology',
    experienceYears: 5,
    fee: 380,
    rating: null,
    clinicName: 'Glow Clinic',
    location: 'Mohandessin, Giza',
    bio: 'Cosmetic and medical dermatology.',
    status: 'pending',
    joined: -2,
  },
]

const PATIENTS = [
  ['u-ali', 'Ali', 'Mohamed', 'patient@careslot.test', -37],
  ['u-mona', 'Mona', 'Saleh', 'mona.saleh@careslot.test', -74],
  ['u-hany', 'Hany', 'Ibrahim', 'hany.ibrahim@careslot.test', -90],
  ['u-rana', 'Rana', 'Tarek', 'rana.tarek@careslot.test', -60],
  ['u-sherif', 'Sherif', 'Kamal', 'sherif.kamal@careslot.test', -12],
  ['u-layla', 'Layla', 'Ahmed', 'layla.ahmed@careslot.test', -20],
  ['u-mahmoud', 'Mahmoud', 'Fathy', 'mahmoud.fathy@careslot.test', -33],
  ['u-dina', 'Dina', 'Samir', 'dina.samir@careslot.test', -5],
  ['u-tamer', 'Tamer', 'Gaber', 'tamer.gaber@careslot.test', -122, 'blocked'],
]

function createSeed() {
  const now = new Date()
  const day = (offset) => toISODate(addDays(parseISODate(today()), offset))
  const stamp = (offset) => addDays(now, offset).toISOString()

  const users = [
    {
      id: 'u-admin',
      role: 'admin',
      firstName: 'System',
      lastName: 'Admin',
      email: 'admin@careslot.test',
      password: DEMO_PASSWORD,
      status: 'active',
      emailVerified: true,
      phone: '',
      createdAt: stamp(-400),
    },
    ...DOCTORS.map((doctor) => ({
      id: doctor.id,
      role: 'doctor',
      firstName: doctor.firstName,
      lastName: doctor.lastName,
      email: doctor.email,
      password: DEMO_PASSWORD,
      status: doctor.status ?? 'active',
      emailVerified: true,
      phone: '+20 100 000 0000',
      createdAt: stamp(doctor.joined),
    })),
    ...PATIENTS.map(([id, firstName, lastName, email, joined, status = 'active']) => ({
      id,
      role: 'patient',
      firstName,
      lastName,
      email,
      password: DEMO_PASSWORD,
      status,
      emailVerified: true,
      phone: '+20 111 000 0000',
      createdAt: stamp(joined),
    })),
  ]

  const doctorProfiles = Object.fromEntries(
    DOCTORS.map((doctor) => [
      doctor.id,
      {
        specialtyId: doctor.specialtyId,
        licenseNumber: `EG-${doctor.id.length}${doctor.experienceYears}0421`,
        bio: doctor.bio,
        experienceYears: doctor.experienceYears,
        fee: doctor.fee,
        rating: doctor.rating,
        clinicName: doctor.clinicName,
        location: doctor.location,
      },
    ]),
  )

  const patientProfiles = Object.fromEntries(
    PATIENTS.map(([id]) => [id, { dateOfBirth: '1996-04-18', gender: 'male' }]),
  )

  const availability = Object.fromEntries(
    DOCTORS.map((doctor) => [
      doctor.id,
      {
        slotMinutes: 30,
        weekly: structuredClone(doctor.week ?? STANDARD_WEEK),
        timeOff:
          doctor.id === 'u-nour' ? [{ id: 'to-1', label: 'New Year break', from: day(10), to: day(12) }] : [],
      },
    ]),
  )

  const appointment = (id, doctorId, patientId, offset, startTime, endTime, status, extra = {}) => ({
    id,
    doctorId,
    patientId,
    date: day(offset),
    startTime,
    endTime,
    status,
    reason: '',
    doctorNote: '',
    cancelledBy: null,
    createdAt: stamp(Math.min(offset, 0) - 3),
    ...extra,
  })

  const appointments = [
    appointment('a-1', 'u-nour', 'u-ali', 1, '10:30', '11:00', 'confirmed', {
      reason: 'Blood pressure follow-up',
    }),
    appointment('a-2', 'u-laila', 'u-ali', 3, '09:00', '09:30', 'pending', { reason: 'Vaccination check' }),
    appointment('a-3', 'u-youssef', 'u-ali', 15, '15:30', '16:00', 'pending', { reason: 'Cleaning' }),
    appointment('a-4', 'u-omar', 'u-ali', -21, '13:00', '13:30', 'completed', {
      reason: 'Skin rash',
      doctorNote: 'Continue the cream for 4 weeks, then book a follow-up.',
    }),
    appointment('a-5', 'u-karim', 'u-ali', -39, '11:30', '12:00', 'cancelled', { cancelledBy: 'patient' }),
    appointment('a-6', 'u-nour', 'u-ali', -64, '10:00', '10:30', 'completed', {
      reason: 'Chest tightness',
      doctorNote: 'ECG normal. Recheck blood pressure in 2 months.',
    }),
    appointment('a-7', 'u-nour', 'u-mona', 0, '09:00', '09:30', 'completed', { reason: 'Check-up' }),
    appointment('a-8', 'u-nour', 'u-hany', 0, '11:30', '12:00', 'confirmed', { reason: 'Chest pain review' }),
    appointment('a-9', 'u-nour', 'u-rana', 0, '13:30', '14:00', 'confirmed', { reason: 'ECG results' }),
    appointment('a-10', 'u-nour', 'u-sherif', 0, '15:00', '15:30', 'confirmed', { reason: 'New patient' }),
    appointment('a-11', 'u-nour', 'u-layla', 1, '12:00', '12:30', 'pending', { reason: 'Palpitations' }),
    appointment('a-12', 'u-nour', 'u-mahmoud', 2, '09:30', '10:00', 'pending', { reason: 'Follow-up' }),
    appointment('a-13', 'u-nour', 'u-dina', 3, '14:00', '14:30', 'pending', { reason: 'New patient' }),
    appointment('a-14', 'u-omar', 'u-mona', 0, '11:00', '11:30', 'pending', { reason: 'Mole check' }),
    appointment('a-15', 'u-laila', 'u-hany', 0, '09:00', '09:30', 'completed', { reason: 'Growth check' }),
    appointment('a-16', 'u-salma', 'u-rana', -6, '10:00', '10:30', 'completed', { reason: 'Migraine' }),
    appointment('a-17', 'u-karim', 'u-sherif', -3, '14:00', '14:30', 'cancelled', { cancelledBy: 'doctor' }),
  ]

  return {
    specialties: SPECIALTIES.map(([id, name, description]) => ({ id, name, description })),
    users,
    doctorProfiles,
    patientProfiles,
    availability,
    appointments,
    settings: { cancellationWindowHours: 24, bookingWindowDays: 30, defaultSlotMinutes: 30 },
    tokens: {},
    session: null,
    outbox: [],
    sequence: 100,
  }
}

function load() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
  return createSeed()
}

export const db = load()

export function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  window.dispatchEvent(new CustomEvent('careslot:mock-db'))
}

export function resetDatabase() {
  localStorage.removeItem(STORAGE_KEY)
  window.location.reload()
}

export function nextId(prefix) {
  db.sequence += 1
  return `${prefix}-${db.sequence}`
}

export function randomToken() {
  return [...crypto.getRandomValues(new Uint8Array(24))]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}
