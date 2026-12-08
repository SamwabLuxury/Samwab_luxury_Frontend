import { describe, expect, it } from 'vitest'
import { houseAndName } from './pieceName'

describe('the sheets’ eyebrow (D106)', () => {
  it('writes the house once when the name already starts with it', () => {
    expect(houseAndName('Chanel', 'Chanel Classic Flap Wallet on Chain (WOC), Light blue')).toBe(
      'Chanel Classic Flap Wallet on Chain (WOC)',
    )
    expect(houseAndName('Louis Vuitton', 'louis vuitton Alma BB, Red')).toBe(
      'louis vuitton Alma BB',
    )
  })

  it('puts the house first when the name leaves it out', () => {
    expect(houseAndName('Hermès', 'Kelly 28, Gold Togo')).toBe('Hermès Kelly 28')
  })

  it('does not drop a house that only starts the same way', () => {
    expect(houseAndName('Dior', 'Diorama Wallet')).toBe('Dior Diorama Wallet')
  })

  it('copes with no house', () => {
    expect(houseAndName('', 'Kelly 28')).toBe('Kelly 28')
  })
})
