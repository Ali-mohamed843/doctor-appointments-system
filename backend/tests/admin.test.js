import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { today } from '../utils/dates.js'
import { DEMO_PASSWORD, startApi } from './helpers/api.js'

let api
let admin
let patient
let User

before(async () => {
  api = await startApi()
  admin = await api.login('admin@careslot.test')
  patient = await api.login('patient@careslot.test')
  ;({ User } = await import('../models/user.model.js'))
})

after(() => api.stop())

describe('admin access', () => {
  test('patients cannot reach admin routes', async () => {
    const response = await api.call('/admin/stats', { token: patient.token })
    assert.equal(response.status, 403)
  })

  test('stats count pending doctors', async () => {
    const response = await api.call('/admin/stats', { token: admin.token })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.pendingApprovals, 2)
  })

  test('stats count the open visits of the next seven days', async () => {
    const { week } = (await api.call('/admin/stats', { token: admin.token })).body.data
    assert.equal(week.length, 7)
    assert.equal(week[0].date, today())
    assert.ok(week.some((day) => day.confirmed + day.pending > 0))
    for (const { date, confirmed, pending } of week) {
      const list = await api.call(`/appointments?scope=upcoming&date=${date}`, { token: admin.token })
      const count = (status) => list.body.data.filter((item) => item.status === status).length
      assert.deepEqual({ confirmed, pending }, { confirmed: count('confirmed'), pending: count('pending') })
    }
  })

  test('search matches first and last name together', async () => {
    const response = await api.call('/admin/users?q=ali%20moh', { token: admin.token })
    assert.equal(response.body.data.items.length, 1)
    assert.equal(response.body.data.total, 1)
  })

  test('a regex in the search box is treated as plain text', async () => {
    const response = await api.call(`/admin/users?q=${encodeURIComponent('.*')}`, { token: admin.token })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.items.length, 0)
    assert.equal(response.body.data.pageCount, 1)
  })
})

describe('user pages', () => {
  const listUsers = async (query) => {
    const response = await api.call(`/admin/users${query}`, { token: admin.token })
    assert.equal(response.status, 200)
    return response.body.data
  }

  test('the first page holds ten users by default', async () => {
    const data = await listUsers('')
    assert.equal(data.items.length, 10)
    assert.equal(data.page, 1)
    assert.equal(data.total, await User.countDocuments({ role: { $ne: 'admin' } }))
    assert.equal(data.pageCount, Math.ceil(data.total / 10))
  })

  test('walking the pages returns every user once', async () => {
    const { pageCount, total } = await listUsers('?pageSize=4')
    const ids = []
    for (let page = 1; page <= pageCount; page += 1) {
      const { items } = await listUsers(`?pageSize=4&page=${page}`)
      ids.push(...items.map((user) => user.id))
    }
    assert.equal(ids.length, total)
    assert.equal(new Set(ids).size, total)
  })

  test('filters apply to the total as well as the rows', async () => {
    const data = await listUsers('?role=doctor&status=pending&pageSize=1')
    assert.equal(data.total, 2)
    assert.equal(data.pageCount, 2)
    assert.equal(data.items[0].status, 'pending')
  })

  test('a page past the end returns the last page', async () => {
    const data = await listUsers('?page=999')
    assert.equal(data.page, data.pageCount)
    assert.ok(data.items.length > 0)
  })

  test('invalid values fall back to safe ones', async () => {
    const invalid = await listUsers('?page=-3&pageSize=abc')
    assert.equal(invalid.page, 1)
    assert.equal(invalid.pageSize, 10)
    const farAway = await listUsers(`?page=${Number.MAX_SAFE_INTEGER}&pageSize=100`)
    assert.equal(farAway.page, 1)
    assert.ok(farAway.items.length > 0)
    const huge = await listUsers('?pageSize=100000')
    assert.equal(huge.pageSize, 100)
  })
})

describe('managing users', () => {
  test('approving a pending doctor lets them log in', async () => {
    const pending = await User.findOne({ email: 'k.rashad@careslot.test' })
    const response = await api.call(`/admin/users/${pending.id}/status`, {
      method: 'PATCH',
      token: admin.token,
      body: { status: 'active' },
    })
    assert.equal(response.status, 200)
    const session = await api.login('k.rashad@careslot.test', DEMO_PASSWORD)
    assert.equal(session.user.role, 'doctor')
  })

  test('blocking a user ends their current session', async () => {
    const mona = await api.login('mona.saleh@careslot.test')
    const user = await User.findOne({ email: 'mona.saleh@careslot.test' })
    const blocked = await api.call(`/admin/users/${user.id}/status`, {
      method: 'PATCH',
      token: admin.token,
      body: { status: 'blocked' },
    })
    assert.equal(blocked.status, 200)
    const response = await api.call('/appointments', { token: mona.token })
    assert.equal(response.status, 401)
  })

  test('admin accounts cannot be changed from the user list', async () => {
    const response = await api.call(`/admin/users/${admin.user.id}/status`, {
      method: 'PATCH',
      token: admin.token,
      body: { status: 'blocked' },
    })
    assert.equal(response.status, 403)
  })

  test('users with upcoming visits cannot be deleted', async () => {
    const response = await api.call(`/admin/users/${patient.user.id}`, {
      method: 'DELETE',
      token: admin.token,
    })
    assert.equal(response.status, 409)
  })
})

describe('specialties', () => {
  test('admins create, rename and delete a specialty', async () => {
    const created = await api.call('/specialties', {
      method: 'POST',
      token: admin.token,
      body: { name: 'Ophthalmology', description: 'Eyes and vision' },
    })
    assert.equal(created.status, 201)
    const renamed = await api.call(`/specialties/${created.body.data.id}`, {
      method: 'PATCH',
      token: admin.token,
      body: { name: 'Eye care' },
    })
    assert.equal(renamed.body.data.name, 'Eye care')
    const removed = await api.call(`/specialties/${created.body.data.id}`, {
      method: 'DELETE',
      token: admin.token,
    })
    assert.equal(removed.status, 200)
  })

  test('names are unique regardless of case', async () => {
    const response = await api.call('/specialties', {
      method: 'POST',
      token: admin.token,
      body: { name: 'cardiology' },
    })
    assert.equal(response.status, 409)
  })

  test('a specialty in use cannot be deleted', async () => {
    const list = await api.call('/specialties')
    const cardiology = list.body.data.find((item) => item.name === 'Cardiology')
    const response = await api.call(`/specialties/${cardiology.id}`, {
      method: 'DELETE',
      token: admin.token,
    })
    assert.equal(response.status, 409)
  })

  test('patients cannot create specialties', async () => {
    const response = await api.call('/specialties', {
      method: 'POST',
      token: patient.token,
      body: { name: 'Nope' },
    })
    assert.equal(response.status, 403)
  })
})

describe('settings', () => {
  test('anyone can read the booking rules', async () => {
    const response = await api.call('/settings')
    assert.equal(response.body.data.cancellationWindowHours, 24)
  })

  test('only signed-out reads may be cached', async () => {
    for (const path of ['/settings', '/specialties']) {
      const guest = await api.call(path)
      assert.match(guest.headers.get('cache-control'), /s-maxage=60/)
      const signedIn = await api.call(path, { token: admin.token })
      assert.match(signedIn.headers.get('cache-control'), /private/)
    }
  })

  test('out-of-range values are rejected', async () => {
    const response = await api.call('/admin/settings', {
      method: 'PUT',
      token: admin.token,
      body: { cancellationWindowHours: 500, bookingWindowDays: 30, defaultSlotMinutes: 30 },
    })
    assert.equal(response.status, 400)
    assert.ok(response.body.errors.cancellationWindowHours)
  })

  test('valid values are saved', async () => {
    const response = await api.call('/admin/settings', {
      method: 'PUT',
      token: admin.token,
      body: { cancellationWindowHours: 12, bookingWindowDays: 45, defaultSlotMinutes: 15 },
    })
    assert.equal(response.status, 200)
    const read = await api.call('/settings')
    assert.equal(read.body.data.cancellationWindowHours, 12)
  })
})
