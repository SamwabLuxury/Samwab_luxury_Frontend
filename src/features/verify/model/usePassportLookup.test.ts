import { describe, expect, it } from 'vitest'
import { parsePassportQuery } from './usePassportLookup'

describe('parsePassportQuery', () => {
  it('reads a printed number, with or without its space', () => {
    expect(parsePassportQuery('0042 17')).toEqual({ kind: 'number', value: '004217' })
    expect(parsePassportQuery(' 004217 ')).toEqual({ kind: 'number', value: '004217' })
  })

  it('reads a passport code, whatever its case', () => {
    expect(parsePassportQuery('9wnrdhr2t3')).toEqual({ kind: 'code', value: '9wnrdhr2t3' })
  })

  it('reads the code at the end of a scanned QR link', () => {
    expect(parsePassportQuery('https://samwabluxury.com/passport/9WNRDHR2T3')).toEqual({
      kind: 'code',
      value: '9WNRDHR2T3',
    })
  })
})
