import { describe, expect, it } from 'vitest'
import { recentSales } from '../data/sell.data'
import { comparePrice } from './pricing'

describe('comparePrice', () => {
  it('places an asking price among recent sales', () => {
    expect(comparePrice(8_900, recentSales)).toEqual({
      below: 4,
      total: 6,
      low: 7_900,
      high: 9_200,
      middle: 8_600,
      position: 'above',
    })
  })
})
