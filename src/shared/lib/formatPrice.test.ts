import { describe, expect, it } from 'vitest'
import { formatCompactPrice, formatPrice } from './formatPrice'

describe('formatPrice', () => {
  it('formats whole dollars with grouping', () => {
    expect(formatPrice(14_200)).toBe('$14,200')
  })
})

describe('formatCompactPrice', () => {
  it('shortens thousands to one decimal with a lowercase k', () => {
    expect(formatCompactPrice(13_100)).toBe('$13.1k')
    expect(formatCompactPrice(8_400)).toBe('$8.4k')
  })
})
