import { describe, expect, it } from 'vitest'
import { formatMonth, formatPhone, formatSince, normalisePhone } from './format'

describe('profile formats', () => {
  it('writes US WhatsApp numbers in groups and stores them without spaces', () => {
    expect(formatPhone('+19175550142')).toBe('+1 917 555 0142')
    expect(formatPhone('+447700900123')).toBe('+447700900123')
    expect(normalisePhone('+1 (917) 555-0142')).toBe('+19175550142')
  })

  it('says how long ago a device was signed in', () => {
    const now = Date.parse('2026-12-08T12:00:00Z')
    expect(formatSince('2026-12-08T11:55:00Z', now)).toBe('now')
    expect(formatSince('2026-12-06T12:00:00Z', now)).toBe('2 days ago')
    expect(formatSince('2026-11-12T12:00:00Z', now)).toBe('12 Nov')
  })

  it('writes the month she joined in Illinois time (Member since, backend E37)', () => {
    expect(formatMonth('2026-11-14T15:30:00Z')).toBe('November 2026')
    // 1 Dec, 03:00 UTC is still 30 Nov in Illinois.
    expect(formatMonth('2026-12-01T03:00:00Z')).toBe('November 2026')
  })
})
