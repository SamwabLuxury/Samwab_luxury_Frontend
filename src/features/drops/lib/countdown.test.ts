import { describe, expect, it } from 'vitest'
import { formatDropTime, getCountdownParts } from './countdown'

describe('getCountdownParts', () => {
  const target = new Date('2026-12-03T18:00:00-06:00')

  it('splits the remaining time into days, hours and minutes', () => {
    const now = target.getTime() - ((1 * 24 + 23) * 60 + 12) * 60_000
    expect(getCountdownParts(target, now)).toEqual({
      days: 1,
      hours: 23,
      minutes: 12,
      seconds: 0,
      totalHours: 47,
      isComplete: false,
    })
  })

  it('clamps to zero once the target has passed', () => {
    const parts = getCountdownParts(target, target.getTime() + 5_000)
    expect(parts).toMatchObject({ days: 0, hours: 0, minutes: 0, isComplete: true })
  })
})

describe('formatDropTime', () => {
  it('writes the weekday and 24-hour time', () => {
    expect(formatDropTime(new Date('2026-12-03T18:00:00-06:00'))).toBe('Thursday, 18:00')
  })

  it('has a short form for compact labels', () => {
    expect(formatDropTime(new Date('2026-12-03T18:00:00-06:00'), 'short')).toBe('Thu 18:00')
  })
})

describe('formatDropTime in Illinois time', () => {
  it('writes an instant from the API (UTC) as the time in Illinois, wherever it runs', () => {
    // 00:00 UTC on a Friday is 18:00 on the Thursday in Chicago (CST, UTC−6).
    expect(formatDropTime(new Date('2026-12-04T00:00:00Z'))).toBe('Thursday, 18:00')
  })
})
