import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { DEMO_PASSWORD, startApi } from './helpers/api.js'

let api
let issueToken
let User

before(async () => {
  api = await startApi()
  ;({ issueToken } = await import('../utils/one-time-tokens.js'))
  ;({ User } = await import('../models/user.model.js'))
})

after(() => api.stop())

function newPatient(email) {
  return { role: 'patient', firstName: 'Sara', lastName: 'Tester', email, password: 'Strong#Pass1' }
}

describe('login', () => {
  test('returns an access token and an httpOnly refresh cookie', async () => {
    const response = await api.call('/auth/login', {
      method: 'POST',
      body: { email: 'patient@careslot.test', password: DEMO_PASSWORD },
    })
    assert.equal(response.status, 200)
    assert.equal(response.body.data.user.role, 'patient')
    assert.ok(response.body.data.accessToken)
    assert.equal(response.body.data.user.password, undefined)
    assert.match(response.setCookie, /careslot_refresh=/)
    assert.match(response.setCookie, /HttpOnly/i)
    assert.match(response.setCookie, /Path=\/api\/v1\/auth/)
    assert.match(response.setCookie, /SameSite=Lax/i)
  })

  test('gives the same answer for a wrong password and an unknown email', async () => {
    const wrongPassword = await api.call('/auth/login', {
      method: 'POST',
      body: { email: 'patient@careslot.test', password: 'Wrong#Pass1' },
    })
    const unknownEmail = await api.call('/auth/login', {
      method: 'POST',
      body: { email: 'nobody@careslot.test', password: 'Wrong#Pass1' },
    })
    assert.equal(wrongPassword.status, 401)
    assert.equal(unknownEmail.status, 401)
    assert.equal(wrongPassword.body.message, unknownEmail.body.message)
  })

  test('rejects MongoDB operators in the credentials', async () => {
    const response = await api.call('/auth/login', {
      method: 'POST',
      body: { email: { $ne: null }, password: { $ne: null } },
    })
    assert.equal(response.status, 401)
  })

  test('refuses blocked accounts', async () => {
    const response = await api.call('/auth/login', {
      method: 'POST',
      body: { email: 'tamer.gaber@careslot.test', password: DEMO_PASSWORD },
    })
    assert.equal(response.status, 403)
    assert.equal(response.body.code, 'ACCOUNT_BLOCKED')
  })
})

describe('access tokens', () => {
  test('protected routes need a token', async () => {
    const response = await api.call('/auth/me')
    assert.equal(response.status, 401)
  })

  test('unsigned tokens are rejected', async () => {
    const { user } = await api.login('patient@careslot.test')
    const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
    const forged = `${encode({ alg: 'none', typ: 'JWT' })}.${encode({ sub: user.id, role: 'admin', ver: 0 })}.`
    const response = await api.call('/admin/stats', { token: forged })
    assert.equal(response.status, 401)
  })

  test('a role claim cannot be raised by editing the token', async () => {
    const { token } = await api.login('patient@careslot.test')
    const [header, payload, signature] = token.split('.')
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString())
    const raised = Buffer.from(JSON.stringify({ ...claims, role: 'admin' })).toString('base64url')
    const response = await api.call('/admin/stats', { token: `${header}.${raised}.${signature}` })
    assert.equal(response.status, 401)
  })
})

describe('refresh and logout', () => {
  test('the refresh cookie issues a new access token', async () => {
    const { cookie } = await api.login('patient@careslot.test')
    const response = await api.call('/auth/refresh', { method: 'POST', cookie })
    assert.equal(response.status, 200)
    assert.ok(response.body.data.accessToken)
  })

  test('refresh without a cookie is refused', async () => {
    const response = await api.call('/auth/refresh', { method: 'POST' })
    assert.equal(response.status, 401)
  })

  test('logout clears the cookie', async () => {
    const response = await api.call('/auth/logout', { method: 'POST' })
    assert.equal(response.status, 200)
    assert.match(response.setCookie, /careslot_refresh=;/)
  })
})

describe('registration and email confirmation', () => {
  test('validates the password', async () => {
    const response = await api.call('/auth/register', {
      method: 'POST',
      body: { ...newPatient('weak@careslot.test'), password: 'weak' },
    })
    assert.equal(response.status, 400)
    assert.ok(response.body.errors.password)
  })

  test('cannot register as an admin', async () => {
    const response = await api.call('/auth/register', {
      method: 'POST',
      body: { ...newPatient('sneaky@careslot.test'), role: 'admin' },
    })
    assert.equal(response.status, 400)
    assert.ok(response.body.errors.role)
  })

  test('rejects an email that is already registered', async () => {
    const response = await api.call('/auth/register', {
      method: 'POST',
      body: newPatient('patient@careslot.test'),
    })
    assert.equal(response.status, 409)
  })

  test('new accounts must confirm their email before logging in', async () => {
    const email = 'sara.tester@careslot.test'
    const registered = await api.call('/auth/register', { method: 'POST', body: newPatient(email) })
    assert.equal(registered.status, 201)

    const early = await api.call('/auth/login', {
      method: 'POST',
      body: { email, password: 'Strong#Pass1' },
    })
    assert.equal(early.status, 403)
    assert.equal(early.body.code, 'EMAIL_NOT_VERIFIED')

    const user = await User.findOne({ email })
    const token = await issueToken('verify', user._id)
    const confirmed = await api.call('/auth/verify-email', { method: 'POST', body: { token } })
    assert.equal(confirmed.status, 200)

    const reused = await api.call('/auth/verify-email', { method: 'POST', body: { token } })
    assert.equal(reused.status, 400)

    const session = await api.login(email, 'Strong#Pass1')
    assert.equal(session.user.role, 'patient')
  })
})

describe('passwords', () => {
  test('forgot password does not reveal whether an account exists', async () => {
    const known = await api.call('/auth/forgot-password', {
      method: 'POST',
      body: { email: 'mona.saleh@careslot.test' },
    })
    const unknown = await api.call('/auth/forgot-password', {
      method: 'POST',
      body: { email: 'ghost@careslot.test' },
    })
    assert.equal(known.status, 200)
    assert.equal(unknown.status, 200)
    assert.equal(known.body.message, unknown.body.message)
  })

  test('a reset link sets a new password once and ends old sessions', async () => {
    const email = 'hany.ibrahim@careslot.test'
    const old = await api.login(email)
    const user = await User.findOne({ email })
    const token = await issueToken('reset', user._id)

    const reset = await api.call('/auth/reset-password', {
      method: 'POST',
      body: { token, password: 'Brand#New2' },
    })
    assert.equal(reset.status, 200)

    const again = await api.call('/auth/reset-password', {
      method: 'POST',
      body: { token, password: 'Other#New3' },
    })
    assert.equal(again.status, 400)

    const stale = await api.call('/auth/me', { token: old.token })
    assert.equal(stale.status, 401)
    const session = await api.login(email, 'Brand#New2')
    assert.equal(session.user.email, email)
  })

  test('changing the password needs the current one and ends other sessions', async () => {
    const email = 'rana.tarek@careslot.test'
    const session = await api.login(email)

    const wrong = await api.call('/auth/password', {
      method: 'PATCH',
      token: session.token,
      body: { currentPassword: 'Wrong#Pass1', newPassword: 'Changed#Pass1' },
    })
    assert.equal(wrong.status, 400)

    const changed = await api.call('/auth/password', {
      method: 'PATCH',
      token: session.token,
      body: { currentPassword: DEMO_PASSWORD, newPassword: 'Changed#Pass1' },
    })
    assert.equal(changed.status, 200)

    const stale = await api.call('/auth/me', { token: session.token })
    assert.equal(stale.status, 401)
  })
})
