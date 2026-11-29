import { describe, expect, it } from 'vitest'
import { demoUser } from '@/features/account'
import { getProduct } from '@/features/catalog'
import { computeTotals } from './totals'

const items = [getProduct('kelly-28-gold-togo'), getProduct('datejust-36-jubilee')]

describe('computeTotals', () => {
  it('adds New York sales tax for a courier to New York', () => {
    expect(computeTotals(items, { method: 'courier', address: demoUser.address })).toEqual({
      pieces: 23_100,
      tax: 2_050,
      taxLabel: 'Sales tax · New York',
      delivery: 0,
      dueNow: 25_150,
    })
  })
})
