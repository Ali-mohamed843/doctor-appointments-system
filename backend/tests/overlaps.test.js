import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, test } from 'node:test'
import { startApi } from './helpers/api.js'

let api
let Appointment
let Doctor
let Setting
let isDate
let shiftDate
let today
let patient
let other
let heart
let skin
let day

function openAllWeek(slotMinutes) {
  return {
    slotMinutes,
    weekly: [0, 1, 2, 3, 4, 5, 6].map((index) => ({
      day: index,
      enabled: true,
      ranges: [{ start: '09:00', end: '17:00' }],
    })),
    timeOff: [],
  }
}

function setVisitLength(doctorId, slotMinutes) {
  return Doctor.updateOne({ user: doctorId }, { availability: openAllWeek(slotMinutes) })
}

function book(session, doctorId, startTime, date = day) {
  return api.call('/appointments', {
    method: 'POST',
    token: session.token,
    body: { doctorId, date, startTime },
  })
}

async function openTimes(doctorId) {
  const response = await api.call(`/doctors/${doctorId}/slots?from=${day}&days=1`, { token: patient.token })
  return response.body.data.days[0].slots.filter((slot) => slot.available).map((slot) => slot.time)
}

before(async () => {
  api = await startApi()
  ;({ Appointment } = await import('../models/appointment.model.js'))
  ;({ Doctor } = await import('../models/doctor.model.js'))
  ;({ Setting } = await import('../models/setting.model.js'))
  ;({ isDate } = await import('../utils/validation.js'))
  ;({ shiftDate, today } = await import('../utils/dates.js'))
  patient = await api.login('patient@careslot.test')
  other = await api.login('mona.saleh@careslot.test')
  const doctors = await api.call('/doctors', { token: patient.token })
  ;[heart, skin] = doctors.body.data.items.map((card) => card.id)
  day = shiftDate(today(), 5)
})

beforeEach(async () => {
  await Appointment.deleteMany({})
  await Promise.all([setVisitLength(heart, 30), setVisitLength(skin, 30)])
})

after(() => api.stop())

describe('overlapping visits', () => {
  test('longer visits hide every time that runs into a booking', async () => {
    assert.equal((await book(patient, heart, '09:30')).status, 201)
    await setVisitLength(heart, 60)
    const times = await openTimes(heart)
    assert.ok(!times.includes('09:00'))
    assert.ok(times.includes('10:00'))
    assert.equal((await book(other, heart, '09:00')).status, 409)
    assert.equal((await book(other, heart, '10:00')).status, 201)
  })

  test('shorter visits hide every time inside a longer booking', async () => {
    await setVisitLength(heart, 60)
    assert.equal((await book(patient, heart, '10:00')).status, 201)
    await setVisitLength(heart, 15)
    const times = await openTimes(heart)
    assert.deepEqual(
      ['09:45', '10:00', '10:15', '10:30', '10:45', '11:00'].filter((time) => times.includes(time)),
      ['09:45', '11:00'],
    )
    assert.equal((await book(other, heart, '10:45')).status, 409)
  })

  test('a patient cannot hold overlapping visits with two doctors', async () => {
    await setVisitLength(skin, 60)
    assert.equal((await book(patient, heart, '09:30')).status, 201)
    const clash = await book(patient, skin, '09:00')
    assert.equal(clash.status, 409)
    assert.match(clash.body.message, /already have another appointment/)
    assert.equal((await book(patient, skin, '10:00')).status, 201)
  })

  test('overlapping requests sent together never both succeed', async () => {
    await setVisitLength(skin, 60)
    for (let round = 0; round < 8; round += 1) {
      await Appointment.deleteMany({})
      await Promise.all([book(patient, heart, '09:30'), book(patient, skin, '09:00')])
      assert.ok((await Appointment.countDocuments({ active: true })) <= 1)
    }
  })

  test('a refused move leaves the visit where it was', async () => {
    const visit = (await book(patient, heart, '11:00')).body.data
    assert.equal((await book(other, heart, '09:30')).status, 201)
    await setVisitLength(heart, 60)
    const moved = await api.call(`/appointments/${visit.id}/reschedule`, {
      method: 'PATCH',
      token: patient.token,
      body: { date: day, startTime: '09:00' },
    })
    assert.equal(moved.status, 409)
    const saved = await Appointment.findById(visit.id)
    assert.equal(saved.startTime, '11:00')
    assert.equal(saved.endTime, '11:30')
  })

  test('a visit can move to a time that overlaps its own old time', async () => {
    const visit = (await book(patient, heart, '09:30')).body.data
    await setVisitLength(heart, 60)
    const moved = await api.call(`/appointments/${visit.id}/reschedule`, {
      method: 'PATCH',
      token: patient.token,
      body: { date: day, startTime: '09:00' },
    })
    assert.equal(moved.status, 200)
    assert.equal(moved.body.data.endTime, '10:00')
  })
})

describe('dates', () => {
  test('only real calendar dates are valid', () => {
    const valid = ['2026-12-31', '2028-02-29', '2027-01-01']
    const invalid = ['2026-12-35', '2026-02-29', '2026-13-01', '2026-00-10', '2026-1-5', '', null, 20261231]
    assert.deepEqual(valid.map(isDate), [true, true, true])
    assert.ok(invalid.every((value) => !isDate(value)))
  })

  test('an impossible date cannot be booked', async () => {
    const [year, month] = today().split('-').map(Number)
    const lastDay = new Date(year, month, 0).getDate()
    const impossible = `${today().slice(0, 8)}${lastDay + 4}`
    const response = await book(patient, heart, '09:30', impossible)
    assert.equal(response.status, 400)
    assert.equal(await Appointment.countDocuments(), 0)
  })
})

describe('booking window', () => {
  test('days after the limit are marked and stay closed', async () => {
    const response = await api.call(`/doctors/${heart}/slots?from=${shiftDate(today(), 28)}&days=7`, {
      token: patient.token,
    })
    const { days } = response.body.data
    assert.deepEqual(
      days.map((entry) => Boolean(entry.tooFar)),
      [false, false, false, true, true, true, true],
    )
    assert.ok(days.slice(3).every((entry) => entry.off && !entry.slots.length))
    assert.equal((await book(patient, heart, '09:30', days[2].date)).status, 201)
    assert.equal((await book(patient, heart, '09:30', days[3].date)).status, 400)
  })

  test('the next opening on a card respects a short limit', async () => {
    const closed = openAllWeek(30)
    closed.timeOff = [{ label: 'Away', from: today(), to: shiftDate(today(), 4) }]
    await Doctor.updateOne({ user: heart }, { availability: closed })
    await Setting.updateOne({ key: 'global' }, { bookingWindowDays: 3 })
    const short = await api.call(`/doctors/${heart}`, { token: patient.token })
    await Setting.updateOne({ key: 'global' }, { bookingWindowDays: 30 })
    const normal = await api.call(`/doctors/${heart}`, { token: patient.token })
    assert.equal(short.body.data.nextAvailable, null)
    assert.equal(normal.body.data.nextAvailable.date, day)
  })
})
