import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, test } from 'node:test'
import { DEMO_PASSWORD, startApi } from './helpers/api.js'

let api
let RateLimit
let User
let createAdmin
let databaseTarget
let ensureResetAllowed
let limitEmails

before(async () => {
  api = await startApi()
  ;({ RateLimit } = await import('../models/rate-limit.model.js'))
  ;({ User } = await import('../models/user.model.js'))
  ;({ createAdmin } = await import('../utils/admins.js'))
  ;({ databaseTarget } = await import('../utils/database-target.js'))
  ;({ ensureResetAllowed } = await import('../scripts/seed.js'))
  ;({ limitEmails } = await import('../utils/limits.js'))
})

beforeEach(() => RateLimit.deleteMany({}))

after(() => api.stop())

function askReset(email) {
  return api.call('/auth/forgot-password', { method: 'POST', body: { email } })
}

async function repeat(times, action) {
  const statuses = []
  for (let index = 0; index < times; index += 1) statuses.push((await action(index)).status)
  return statuses
}

describe('email limits', () => {
  test('one address gets at most five emails an hour', async () => {
    const statuses = await repeat(6, () => askReset('patient@careslot.test'))
    assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429])
  })

  test('unknown addresses are limited the same way', async () => {
    const statuses = await repeat(6, () => askReset('ghost@careslot.test'))
    assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429])
  })

  test('one visitor can ask for at most ten emails an hour', async () => {
    const statuses = await repeat(11, (index) => askReset(`person${index}@careslot.test`))
    assert.deepEqual(statuses, [...Array(10).fill(200), 429])
  })

  test('sign up and resend share the same limit', async () => {
    const email = 'limit.tester@careslot.test'
    const registered = await api.call('/auth/register', {
      method: 'POST',
      body: { role: 'patient', firstName: 'Limit', lastName: 'Tester', email, password: 'Strong#Pass1' },
    })
    assert.equal(registered.status, 201)
    const statuses = await repeat(5, () =>
      api.call('/auth/resend-verification', { method: 'POST', body: { email } }),
    )
    assert.deepEqual(statuses, [200, 200, 200, 200, 429])
  })

  test('requests sent together are all counted', async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 20 }, (_, index) => limitEmails(`10.0.0.${index}`, 'flood@careslot.test')),
    )
    assert.equal(results.filter((result) => result.status === 'fulfilled').length, 5)
    assert.ok(results.every((result) => result.status === 'fulfilled' || result.reason.status === 429))
  })

  test('the limit opens again after an hour', async () => {
    await repeat(6, () => askReset('patient@careslot.test'))
    await RateLimit.updateMany({}, { expiresAt: new Date(Date.now() - 1000) })
    assert.equal((await askReset('patient@careslot.test')).status, 200)
  })
})

describe('login limit', () => {
  test('repeated tries on one account are stopped', async () => {
    const attempt = () =>
      api.call('/auth/login', {
        method: 'POST',
        body: { email: 'patient@careslot.test', password: 'Wrong#Pass1' },
      })
    assert.deepEqual(await repeat(11, attempt), [...Array(10).fill(401), 429])
    const someoneElse = await api.login('mona.saleh@careslot.test')
    assert.equal(someoneElse.user.role, 'patient')
  })
})

describe('database reset', () => {
  test('a database with data is never reset by default', async () => {
    const users = await User.countDocuments()
    assert.ok(users > 0)
    await assert.rejects(ensureResetAllowed([]), /Stopped, nothing was changed/)
    await assert.rejects(ensureResetAllowed(['--force']), /Stopped/)
    await assert.rejects(ensureResetAllowed(['--reset=other.mongodb.net/careslot']), /Stopped/)
    assert.equal(await User.countDocuments(), users)
  })

  test('naming the exact database allows it', async () => {
    await ensureResetAllowed([`--reset=${databaseTarget()}`])
  })

  test('the message never shows the database password', async () => {
    const { MONGODB_URI } = await import('../config/env.js')
    assert.ok(MONGODB_URI.includes(databaseTarget().split('/')[0]))
    assert.ok(!databaseTarget().includes('@'))
  })
})

describe('adding an admin', () => {
  test('creates one admin and keeps everyone else', async () => {
    const users = await User.countDocuments()
    await createAdmin({
      firstName: 'New',
      lastName: 'Admin',
      email: 'New.Admin@careslot.test',
      password: DEMO_PASSWORD,
    })
    assert.equal(await User.countDocuments(), users + 1)
    const session = await api.login('new.admin@careslot.test')
    assert.equal(session.user.role, 'admin')
    assert.equal((await api.call('/admin/stats', { token: session.token })).status, 200)
  })

  test('weak passwords and used emails are refused', async () => {
    const details = { firstName: 'New', lastName: 'Admin', email: 'second@careslot.test' }
    await assert.rejects(createAdmin({ ...details, password: 'short' }), /at least 8 characters/)
    await assert.rejects(
      createAdmin({ ...details, email: 'patient@careslot.test', password: DEMO_PASSWORD }),
      /already exists/,
    )
  })
})
