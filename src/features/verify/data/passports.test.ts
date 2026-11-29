import { describe, expect, it } from 'vitest'
import { formatPassportNumber, lookupPassport } from './passports'

describe('lookupPassport', () => {
  it('finds a live passport however the number is typed', () => {
    expect(lookupPassport('004217')).toMatchObject({ kind: 'verified', number: '0042 17' })
    expect(lookupPassport('Nº 0042-17').kind).toBe('verified')
  })

  it('reports sold, closed and unknown passports', () => {
    expect(lookupPassport('0045 12')).toMatchObject({ kind: 'sold', soldIn: 'Drop 03' })
    expect(lookupPassport('0038 22')).toMatchObject({ kind: 'closed' })
    expect(lookupPassport('0042 71')).toEqual({ kind: 'not-found', number: '0042 71' })
  })

  it('formats typed digits as a passport number', () => {
    expect(formatPassportNumber('004271')).toBe('0042 71')
  })
})
