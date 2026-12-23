import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { clinicInstant, nowMinutes, today } from './dates.js'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('clinic time', () => {
  test('the day changes at midnight in Cairo, wherever the browser is', () => {
    vi.setSystemTime(new Date('2026-12-21T21:59:00Z'))
    expect(today()).toBe('2026-12-21')
    expect(nowMinutes()).toBe(23 * 60 + 59)
    vi.setSystemTime(new Date('2026-12-21T22:00:00Z'))
    expect(today()).toBe('2026-12-22')
    expect(nowMinutes()).toBe(0)
  })

  test('visit times are read as Cairo time in winter and summer', () => {
    expect(new Date(clinicInstant('2026-12-22', '10:00')).toISOString()).toBe('2026-12-22T08:00:00.000Z')
    expect(new Date(clinicInstant('2026-07-22', '10:00')).toISOString()).toBe('2026-07-22T07:00:00.000Z')
  })
})
