import { describe, expect, test } from 'vitest'
import { pageItems } from './pagination'

describe('pageItems', () => {
  test('lists every page when there are few', () => {
    expect(pageItems(1, 2)).toEqual([1, 2])
    expect(pageItems(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  test('shortens the end when near the start', () => {
    expect(pageItems(1, 20)).toEqual([1, 2, 3, 4, 5, 'gap-end', 20])
  })

  test('shortens both sides in the middle', () => {
    expect(pageItems(10, 20)).toEqual([1, 'gap-start', 9, 10, 11, 'gap-end', 20])
  })

  test('shortens the start when near the end', () => {
    expect(pageItems(20, 20)).toEqual([1, 'gap-start', 16, 17, 18, 19, 20])
  })

  test('always includes the current page once', () => {
    for (let page = 1; page <= 12; page += 1) {
      expect(pageItems(page, 12).filter((item) => item === page)).toHaveLength(1)
    }
  })
})
