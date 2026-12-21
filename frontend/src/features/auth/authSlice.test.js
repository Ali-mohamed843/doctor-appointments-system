import { describe, expect, test } from 'vitest'
import reducer, { sessionEnded, sessionStarted, userUpdated } from './authSlice.js'

const user = { id: 'u1', firstName: 'Ali', role: 'patient' }

describe('authSlice', () => {
  test('starts idle with no session', () => {
    expect(reducer(undefined, { type: 'init' })).toEqual({ status: 'idle', accessToken: null, user: null })
  })

  test('marks the session as checking while it is restored', () => {
    expect(reducer(undefined, { type: 'auth/restore/pending' }).status).toBe('checking')
  })

  test('stores the token and user when a session starts', () => {
    const state = reducer(undefined, sessionStarted({ accessToken: 'token', user }))
    expect(state).toEqual({ status: 'ready', accessToken: 'token', user })
  })

  test('merges profile changes into the user', () => {
    const started = reducer(undefined, sessionStarted({ accessToken: 'token', user }))
    const state = reducer(started, userUpdated({ firstName: 'Aly' }))
    expect(state.user).toEqual({ ...user, firstName: 'Aly' })
  })

  test('clears everything when the session ends', () => {
    const started = reducer(undefined, sessionStarted({ accessToken: 'token', user }))
    expect(reducer(started, sessionEnded())).toEqual({ status: 'ready', accessToken: null, user: null })
  })
})
