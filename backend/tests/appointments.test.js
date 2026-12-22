import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { startApi } from './helpers/api.js'

let api
let patient
let doctor
let nour
let openDay
let openSlots
let booking

before(async () => {
  api = await startApi()
  patient = await api.login('patient@careslot.test')
  doctor = await api.login('doctor@careslot.test')
  const doctors = await api.call('/doctors', { token: patient.token })
  nour = doctors.body.data.items.find((card) => card.lastName === 'Hassan')
  const slots = await api.call(`/doctors/${nour.id}/slots?days=14`, { token: patient.token })
  openDay = slots.body.data.days.find(
    (day, index) => index >= 2 && day.slots.filter((slot) => slot.available).length >= 4,
  )
  openSlots = openDay.slots.filter((slot) => slot.available).map((slot) => slot.time)
})

after(() => api.stop())

function book(session, startTime, extra = {}) {
  return api.call('/appointments', {
    method: 'POST',
    token: session.token,
    body: { doctorId: nour.id, date: openDay.date, startTime, ...extra },
  })
}

describe('booking', () => {
  test('a patient books an open slot as pending', async () => {
    const response = await book(patient, openSlots[0], { reason: 'Chest pain <script>' })
    assert.equal(response.status, 201)
    assert.equal(response.body.data.status, 'pending')
    assert.equal(response.body.data.date, openDay.date)
    booking = response.body.data
  })

  test('the same slot cannot be booked twice', async () => {
    const mona = await api.login('mona.saleh@careslot.test')
    const response = await book(mona, openSlots[0])
    assert.equal(response.status, 409)
  })

  test('only one of several simultaneous requests for a slot wins', async () => {
    const sessions = await Promise.all(
      ['hany.ibrahim@careslot.test', 'rana.tarek@careslot.test', 'dina.samir@careslot.test'].map((email) =>
        api.login(email),
      ),
    )
    const results = await Promise.all(sessions.map((session) => book(session, openSlots[1])))
    const statuses = results.map((result) => result.status).sort()
    assert.deepEqual(statuses, [201, 409, 409])
  })

  test('a patient cannot hold two visits at the same time', async () => {
    const other = await api.call('/doctors', { token: patient.token })
    const omar = other.body.data.items.find((card) => card.lastName === 'Farouk')
    const response = await api.call('/appointments', {
      method: 'POST',
      token: patient.token,
      body: { doctorId: omar.id, date: openDay.date, startTime: openSlots[0] },
    })
    assert.ok([400, 409].includes(response.status))
  })

  test('times outside working hours are rejected', async () => {
    const response = await book(patient, '23:00')
    assert.equal(response.status, 400)
  })

  test('bad booking details keep their own errors', async () => {
    const request = (body) =>
      api.call('/appointments', {
        method: 'POST',
        token: patient.token,
        body: { doctorId: nour.id, date: openDay.date, startTime: openSlots[2], ...body },
      })
    assert.equal((await request({ doctorId: '64b000000000000000000000' })).status, 404)
    assert.equal((await request({ doctorId: 'nope' })).status, 404)
    assert.equal((await request({ date: 'soon' })).status, 400)
    assert.equal((await request({ startTime: [openSlots[2]] })).status, 400)
    assert.equal((await request({ date: '2020-01-01' })).status, 400)
    assert.equal((await request({ date: '2099-01-01' })).status, 400)
  })

  test('ignoring a booking frees its slot only for its own patient', async () => {
    const isOpen = async (session) => {
      const response = await api.call(`/doctors/${nour.id}/slots?days=14&ignore=${booking.id}`, {
        token: session.token,
      })
      const day = response.body.data.days.find((entry) => entry.date === openDay.date)
      return day.slots.find((slot) => slot.time === openSlots[0]).available
    }
    assert.equal(await isOpen(patient), true)
    assert.equal(await isOpen(await api.login('mona.saleh@careslot.test')), false)
  })

  test('doctors cannot book appointments', async () => {
    const response = await book(doctor, openSlots[2])
    assert.equal(response.status, 403)
  })
})

describe('who can see and change an appointment', () => {
  test('patients only see their own appointments', async () => {
    const response = await api.call('/appointments', { token: patient.token })
    assert.equal(response.status, 200)
    assert.ok(response.body.data.every((item) => item.patientId === patient.user.id))
  })

  test('doctors only see their own appointments', async () => {
    const response = await api.call('/appointments?status=pending', { token: doctor.token })
    assert.ok(response.body.data.length > 0)
    assert.ok(response.body.data.every((item) => item.doctorId === doctor.user.id))
  })

  test("another patient's appointment looks like it does not exist", async () => {
    const mona = await api.login('mona.saleh@careslot.test')
    const response = await api.call(`/appointments/${booking.id}/cancel`, {
      method: 'PATCH',
      token: mona.token,
    })
    assert.equal(response.status, 404)
  })

  test("another doctor cannot approve this doctor's appointment", async () => {
    const omar = await api.login('omar.farouk@careslot.test')
    const response = await api.call(`/appointments/${booking.id}/status`, {
      method: 'PATCH',
      token: omar.token,
      body: { status: 'confirmed' },
    })
    assert.equal(response.status, 404)
  })
})

describe('status changes', () => {
  test('the doctor approves with a note', async () => {
    const response = await api.call(`/appointments/${booking.id}/status`, {
      method: 'PATCH',
      token: doctor.token,
      body: { status: 'confirmed', note: 'Bring your ECG' },
    })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.status, 'confirmed')
    assert.equal(response.body.data.doctorNote, 'Bring your ECG')
  })

  test('a confirmed appointment cannot go back to pending', async () => {
    const response = await api.call(`/appointments/${booking.id}/status`, {
      method: 'PATCH',
      token: doctor.token,
      body: { status: 'pending' },
    })
    assert.equal(response.status, 409)
  })

  test('rescheduling moves the visit and asks the doctor again', async () => {
    const response = await api.call(`/appointments/${booking.id}/reschedule`, {
      method: 'PATCH',
      token: patient.token,
      body: { date: openDay.date, startTime: openSlots.at(-1) },
    })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.startTime, openSlots.at(-1))
    assert.equal(response.body.data.status, 'pending')
  })

  test('the freed slot can be booked again', async () => {
    const mona = await api.login('mona.saleh@careslot.test')
    const response = await book(mona, openSlots[0])
    assert.equal(response.status, 201)
  })

  test('the patient cancels', async () => {
    const response = await api.call(`/appointments/${booking.id}/cancel`, {
      method: 'PATCH',
      token: patient.token,
    })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.status, 'cancelled')
    assert.equal(response.body.data.cancelledBy, 'patient')
  })

  test('changes are refused inside the cancellation window', async () => {
    const { Appointment } = await import('../models/appointment.model.js')
    const { today } = await import('../utils/dates.js')
    const soon = await Appointment.create({
      doctor: doctor.user.id,
      patient: patient.user.id,
      date: today(),
      startTime: '23:30',
      endTime: '23:59',
      status: 'confirmed',
    })
    const response = await api.call(`/appointments/${soon.id}/cancel`, {
      method: 'PATCH',
      token: patient.token,
    })
    assert.equal(response.status, 409)
  })
})
