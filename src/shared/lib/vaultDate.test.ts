import { describe, expect, it } from 'vitest'
import {
  formatVaultDayMonth,
  formatVaultLongDate,
  formatVaultShortDate,
  formatVaultTimestamp,
} from './date'

// 03:30 UTC on 12 Dec is still the evening of 11 Dec at the vault, whatever this machine says.
const lateEvening = '2026-12-12T03:30:00Z'

describe('dates on the vault’s clock', () => {
  it('draws an instant on the Chicago calendar, so the server and the browser agree', () => {
    expect(formatVaultLongDate(lateEvening)).toBe('11 December 2026')
    expect(formatVaultShortDate(lateEvening)).toBe('Fri 11 Dec')
    expect(formatVaultDayMonth(lateEvening)).toBe('11.12')
    expect(formatVaultTimestamp(lateEvening)).toBe('11/12/2026, 21:30:00')
  })
})
