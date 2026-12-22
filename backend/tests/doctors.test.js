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
    assert.equal(response.body.data.total, 6)
    const names = response.body.data.items.map((card) => card.lastName)
    assert.ok(!names.includes('Rashad'))
    assert.ok(!names.includes('Ezzat'))
  })

  test('cards carry no private account fields', async () => {
    const response = await api.call('/doctors', { token: patient.token })
    for (const card of response.body.data.items) {
      assert.equal(card.password, undefined)
      assert.equal(card.tokenVersion, undefined)
    }
  })

  test('filters by specialty and name', async () => {
    const all = await api.call('/doctors', { token: patient.token })
    const nour = all.body.data.items.find((card) => card.lastName === 'Hassan')
    const response = await api.call(`/doctors?specialty=${nour.specialty.id}&q=nou`, {
      token: patient.token,
    })
    assert.equal(response.body.data.items.length, 1)
    assert.equal(response.body.data.items[0].id, nour.id)
  })

  test('search text is matched literally', async () => {
    const response = await api.call(`/doctors?q=${encodeURIComponent('.*')}`, { token: patient.token })
    assert.equal(response.body.data.total, 0)
    assert.equal(response.body.data.pageCount, 1)
  })

  test('an unknown specialty gives an empty page', async () => {
    for (const specialty of ['nope', 'twelve-chars', '64b000000000000000000000']) {
      const response = await api.call(`/doctors?specialty=${specialty}`, { token: patient.token })
      assert.equal(response.status, 200)
      assert.deepEqual(response.body.data.items, [])
    }
  })

  test('every sort pages through each doctor once', async () => {
    const opening = (card) =>
      card.nextAvailable ? `${card.nextAvailable.date} ${card.nextAvailable.time}` : '~'
    const inOrder = {
      soonest: (a, b) => opening(a) <= opening(b),
      rating: (a, b) => (a.rating ?? 0) >= (b.rating ?? 0),
      fee: (a, b) => a.fee <= b.fee,
    }
    for (const [sort, ordered] of Object.entries(inOrder)) {
      const cards = []
      for (const page of [1, 2, 3]) {
        const response = await api.call(`/doctors?sort=${sort}&pageSize=2&page=${page}`, {
          token: patient.token,
        })
        assert.equal(response.body.data.pageCount, 3)
        cards.push(...response.body.data.items)
      }
      assert.equal(new Set(cards.map((card) => card.id)).size, 6)
      assert.ok(cards.every((card, index) => index === 0 || ordered(cards[index - 1], card)))
    }
  })

  test('fee, rating and opening filters match the cards', async () => {
    const { items, fees } = (await api.call('/doctors', { token: patient.token })).body.data
    const list = async (query) => (await api.call(`/doctors?${query}`, { token: patient.token })).body.data
    const { shiftDate, today } = await import('../utils/dates.js')
    const ids = (cards) => cards.map((card) => card.id).sort()
    const expectSame = async (query, keep) => {
      const page = await list(query)
      assert.deepEqual(ids(page.items), ids(items.filter(keep)), query)
      assert.deepEqual(page.fees, fees)
    }
    const allFees = items.map((card) => card.fee)
    assert.deepEqual(fees, { min: Math.min(...allFees), max: Math.max(...allFees) })
    await expectSame(`maxFee=${fees.min}`, (card) => card.fee <= fees.min)
    await expectSame('maxFee=0', (card) => card.fee <= 0)
    await expectSame('minRating=4.5', (card) => (card.rating ?? 0) >= 4.5)
    for (const days of [1, 7]) {
      const last = shiftDate(today(), days - 1)
      const free = (card) => Boolean(card.nextAvailable) && card.nextAvailable.date <= last
      await expectSame(`freeWithin=${days}`, free)
      await expectSame(`freeWithin=${days}&sort=fee`, free)
    }
  })

  test('the card shows the first open slot', async () => {
    const { items } = (await api.call('/doctors', { token: patient.token })).body.data
    for (const card of items) {
      const response = await api.call(`/doctors/${card.id}/slots?days=14`, { token: patient.token })
      const day = response.body.data.days.find((entry) => entry.slots.some((slot) => slot.available))
      const slot = day?.slots.find((entry) => entry.available)
      assert.deepEqual(card.nextAvailable, day ? { date: day.date, time: slot.time } : null)
    }
  })

  test('shows two weeks of slots', async () => {
    const all = await api.call('/doctors', { token: patient.token })
    const nour = all.body.data.items.find((card) => card.lastName === 'Hassan')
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
