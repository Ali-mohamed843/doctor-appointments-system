import { describe, expect, test } from 'vitest'
import { addMinutes, countSlots, findRangeProblem, slotStarts, weekSummary } from './schedule.js'

describe('schedule helpers', () => {
  test('adds minutes across the hour', () => {
    expect(addMinutes('09:45', 30)).toBe('10:15')
  })

  test('lists slot start times that fully fit in each range', () => {
    expect(
      slotStarts(
        [
          { start: '09:00', end: '10:30' },
          { start: '14:00', end: '14:50' },
        ],
        30,
      ),
    ).toEqual(['09:00', '09:30', '10:00', '14:00'])
  })

  test('finds ranges that end before they start', () => {
    expect(findRangeProblem([{ start: '12:00', end: '09:00' }])).toBe('Each range must end after it starts')
  })

  test('finds overlapping ranges in any order', () => {
    expect(
      findRangeProblem([
        { start: '11:00', end: '13:00' },
        { start: '09:00', end: '12:00' },
      ]),
    ).toBe('Time ranges on the same day cannot overlap')
  })

  test('accepts ranges that touch', () => {
    expect(
      findRangeProblem([
        { start: '09:00', end: '12:00' },
        { start: '12:00', end: '13:00' },
      ]),
    ).toBeNull()
  })

  test('summarises only the enabled days', () => {
    const weekly = [
      { day: 1, enabled: true, ranges: [{ start: '09:00', end: '12:00' }] },
      { day: 2, enabled: false, ranges: [{ start: '09:00', end: '17:00' }] },
      { day: 3, enabled: true, ranges: [{ start: '10:00', end: '11:00' }] },
    ]
    expect(weekSummary(weekly, 30)).toEqual({ slots: 8, minutes: 240, days: 2 })
    expect(countSlots(weekly[0].ranges, 45)).toBe(4)
  })
})
