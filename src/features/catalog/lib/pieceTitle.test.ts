import { describe, expect, it } from 'vitest'
import { pieceTitle } from './pieceTitle'

describe('pieceTitle', () => {
  it('puts the house before the short name', () => {
    expect(pieceTitle({ designer: 'Hermès', name: 'Kelly 28, Gold Togo' })).toBe('Hermès Kelly 28')
  })

  it('doesn’t repeat a house the name already starts with', () => {
    expect(
      pieceTitle({ designer: 'Chanel', name: 'Chanel Quilted Shopping Tote, Black Aged Calfskin' }),
    ).toBe('Chanel Quilted Shopping Tote')
  })
})
