import { describe, expect, it } from 'vitest'
import {
  clockAt,
  demoHandOver,
  hoursRows,
  parseClock,
  pickupLabel,
  shortPieceName,
  trackingUrl,
  zonedIso,
} from './vaultTime'

const CHICAGO = 'America/Chicago'

describe('vault time', () => {
  it('books in Chicago time, summer and winter', () => {
    expect(zonedIso('2026-11-20', '14:00', CHICAGO)).toBe('2026-11-20T20:00:00.000Z')
    expect(zonedIso('2026-07-20', '14:00', CHICAGO)).toBe('2026-07-20T19:00:00.000Z')
    expect(clockAt('2026-11-20T20:00:00Z', CHICAGO)).toBe('14:00')
  })

  it('writes the pickup the way the Figma does', () => {
    expect(pickupLabel('2026-11-20T20:00:00Z', CHICAGO)).toBe('Fri 20 Nov, 14:00')
  })

  it('takes 24-hour times only', () => {
    expect(parseClock('14:00')).toBe('14:00')
    expect(parseClock(' 9.30 ')).toBe('09:30')
    expect(parseClock('2pm')).toBeNull()
    expect(parseClock('24:00')).toBeNull()
    expect(parseClock('')).toBeNull()
  })

  it('turns the hours into rows, with the closed days', () => {
    expect(hoursRows('Mon–Fri 10:00–18:00, Sat 10:00–14:00')).toEqual([
      { days: 'Mon–Fri', hours: '10:00–18:00' },
      { days: 'Saturday', hours: '10:00–14:00' },
      { days: 'Sunday', hours: 'Closed' },
    ])
    expect(hoursRows('')).toEqual([])
  })

  it('shortens piece names and links the big carriers', () => {
    expect(shortPieceName('Kelly 28, Gold Togo')).toBe('Kelly')
    expect(trackingUrl('FedEx', '7781 2290')).toContain('trknbr=77812290')
    expect(trackingUrl('Other courier', '1')).toBeUndefined()
  })

  it('makes five open days for placeholder orders, Sundays skipped', () => {
    const days = demoHandOver(new Date('2026-11-21T22:00:00Z')).openDays
    expect(days.map((day) => day.date)).toEqual([
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
      '2026-11-27',
    ])
  })
})
