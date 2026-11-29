import { describe, expect, it } from 'vitest'
import { capitalise, maskEmail, padNumber, pluralize, spellCount } from './text'

describe('text helpers', () => {
  it('spells small counts and keeps large ones numeric', () => {
    expect(capitalise(spellCount(8))).toBe('Eight')
    expect(spellCount(1284)).toBe('1,284')
  })

  it('pluralizes with grouping', () => {
    expect(pluralize(1, 'piece')).toBe('1 piece')
    expect(pluralize(1284, 'piece')).toBe('1,284 pieces')
    expect(pluralize(2, 'house', 'houses')).toBe('2 houses')
  })

  it('masks emails for guests', () => {
    expect(maskEmail('amara.bello@example.com')).toBe('a•••@•••.com')
  })

  it('zero-pads numbers', () => {
    expect(padNumber(3)).toBe('03')
    expect(padNumber(12)).toBe('12')
  })
})
