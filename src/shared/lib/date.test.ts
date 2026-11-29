import { describe, expect, it } from 'vitest'
import { formatShortDate, parseLocalDate, toIsoDate, upcomingWorkingDays } from './date'

describe('date helpers', () => {
  it('parses ISO dates as local days', () => {
    expect(toIsoDate(parseLocalDate('2026-11-26'))).toBe('2026-11-26')
  })

  it('formats short dates the way the brand writes them', () => {
    expect(formatShortDate(parseLocalDate('2026-11-26'))).toBe('Thu 26 Nov')
  })

  it('skips Sundays when listing working days', () => {
    const days = upcomingWorkingDays(parseLocalDate('2026-11-26'), 5).map(toIsoDate)
    expect(days).toEqual(['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-30', '2026-12-01'])
  })
})
