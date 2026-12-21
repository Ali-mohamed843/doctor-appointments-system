import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { startApi } from './helpers/api.js'

let api
let patient
let doctor

before(async () => {
  api = await startApi()
  patient = await api.login('patient@careslot.test')
  doctor = await api.login('doctor@careslot.test')
})

after(() => api.stop())

describe('finding doctors', () => {
  test('lists only approved doctors', async () => {
    const response = await api.call('/doctors', { token: patient.token })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.length, 6)
    const names = response.body.data.map((card) => card.lastName)
    assert.ok(!names.includes('Rashad'))
    assert.ok(!names.includes('Ezzat'))
  })

  test('cards carry no private account fields', async () => {
    const response = await api.call('/doctors', { token: patient.token })
    for (const card of response.body.data) {
      assert.equal(card.password, undefined)
      assert.equal(card.tokenVersion, undefined)
    }
  })

  test('filters by specialty and name', async () => {
    const all = await api.call('/doctors', { token: patient.token })
    const nour = all.body.data.find((card) => card.lastName === 'Hassan')
    const response = await api.call(`/doctors?specialty=${nour.specialty.id}&q=nou`, {
      token: patient.token,
    })
    assert.equal(response.body.data.length, 1)
    assert.equal(response.body.data[0].id, nour.id)
  })

  test('shows two weeks of slots', async () => {
    const all = await api.call('/doctors', { token: patient.token })
    const nour = all.body.data.find((card) => card.lastName === 'Hassan')
    const response = await api.call(`/doctors/${nour.id}/slots?days=14`, { token: patient.token })
    assert.equal(response.body.data.days.length, 14)
    assert.ok(response.body.data.days.some((day) => day.slots.some((slot) => slot.available)))
  })

  test('a pending doctor cannot be opened by id', async () => {
    const { User } = await import('../models/user.model.js')
    const pending = await User.findOne({ email: 'k.rashad@careslot.test' })
    const response = await api.call(`/doctors/${pending.id}`, { token: patient.token })
    assert.equal(response.status, 404)
  })

  test('guests must log in first', async () => {
    const response = await api.call('/doctors')
    assert.equal(response.status, 401)
  })
})

describe('doctor workspace', () => {
  test('patients cannot open doctor-only pages', async () => {
    const response = await api.call('/doctors/me', { token: patient.token })
    assert.equal(response.status, 403)
  })

  test('the profile has no password field', async () => {
    const response = await api.call('/doctors/me', { token: doctor.token })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.password, undefined)
  })

  test('saving availability keeps time-off entries', async () => {
    const current = await api.call('/doctors/me/availability', { token: doctor.token })
    const weekly = current.body.data.weekly.map((day) => (day.day === 0 ? { ...day, enabled: true } : day))
    const response = await api.call('/doctors/me/availability', {
      method: 'PUT',
      token: doctor.token,
      body: { ...current.body.data, slotMinutes: 45, weekly },
    })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.slotMinutes, 45)
    assert.equal(response.body.data.timeOff[0]?.id, current.body.data.timeOff[0]?.id)
  })

  test('overlapping hours on one day are rejected', async () => {
    const current = await api.call('/doctors/me/availability', { token: doctor.token })
    const weekly = current.body.data.weekly.map((day) =>
      day.day === 1
        ? {
            ...day,
            enabled: true,
            ranges: [
              { start: '09:00', end: '12:00' },
              { start: '11:00', end: '13:00' },
            ],
          }
        : day,
    )
    const response = await api.call('/doctors/me/availability', {
      method: 'PUT',
      token: doctor.token,
      body: { ...current.body.data, weekly },
    })
    assert.equal(response.status, 400)
  })

  test('stats describe the week', async () => {
    const response = await api.call('/doctors/me/stats', { token: doctor.token })
    assert.equal(response.status, 200)
    assert.equal(typeof response.body.data.weekCapacity, 'number')
  })
})
