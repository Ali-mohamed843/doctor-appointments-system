import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { canChange, hoursUntil } from './changeWindow.js'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-21T10:00:00+02:00'))
})

afterEach(() => vi.useRealTimers())

describe('changeWindow', () => {
  test('counts the hours until the visit', () => {
    expect(hoursUntil({ date: '2026-12-22', startTime: '10:00' })).toBe(24)
  })

  test('allows changes outside the window', () => {
    expect(canChange({ status: 'pending', date: '2026-12-23', startTime: '09:00' }, 24)).toBe(true)
  })

  test('blocks changes inside the window', () => {
    expect(canChange({ status: 'confirmed', date: '2026-12-21', startTime: '18:00' }, 24)).toBe(false)
  })

  test('finished or cancelled visits cannot change', () => {
    expect(canChange({ status: 'cancelled', date: '2027-01-10', startTime: '09:00' }, 24)).toBe(false)
    expect(canChange({ status: 'completed', date: '2027-01-10', startTime: '09:00' }, 24)).toBe(false)
  })
})
