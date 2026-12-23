import { describe, expect, test } from 'vitest'
import { pageAfterLogin } from './session.js'

describe('pageAfterLogin', () => {
  test('returns to the same page with its filters', () => {
    const from = { pathname: '/doctors', search: '?specialty=heart&q=nour', hash: '#list' }
    expect(pageAfterLogin(from, 'patient')).toBe('/doctors?specialty=heart&q=nour#list')
  })

  test('keeps the visit that is being moved', () => {
    const from = { pathname: '/doctors/d1', search: '?reschedule=a1', hash: '' }
    expect(pageAfterLogin(from, 'patient')).toBe('/doctors/d1?reschedule=a1')
  })

  test('opens the home page of the role otherwise', () => {
    expect(pageAfterLogin(undefined, 'doctor')).toBe('/doctor')
    expect(pageAfterLogin({ pathname: '/login', search: '' }, 'admin')).toBe('/admin')
  })
})
