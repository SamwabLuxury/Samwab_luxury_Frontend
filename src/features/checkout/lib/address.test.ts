import { describe, expect, it } from 'vitest'
import { formatAddress } from '@/features/account'
import { countryName, countryOptions, isCompleteAddress, tidyAddress } from './address'
import { computeTotals } from './totals'

const lagos = {
  line1: '12 Admiralty Way',
  city: 'Lekki',
  region: '',
  postcode: '',
  country: 'Nigeria',
}
const newYork = {
  line1: '88 Hudson Street',
  city: 'New York',
  region: 'NY',
  postcode: '10013',
  country: 'United States',
}

describe('delivery address', () => {
  it('needs a state and ZIP code only in the United States', () => {
    expect(isCompleteAddress(lagos)).toBe(true)
    expect(isCompleteAddress(newYork)).toBe(true)
    expect(isCompleteAddress({ ...newYork, postcode: '' })).toBe(false)
    expect(isCompleteAddress({ ...newYork, region: 'New York' })).toBe(false)
    expect(isCompleteAddress({ ...lagos, line1: '   ' })).toBe(false)
  })

  it('writes out country codes and drops stray spaces', () => {
    expect(countryName('NG')).toBe('Nigeria')
    expect(tidyAddress({ ...lagos, city: ' Lekki ', country: 'NG' })).toEqual(lagos)
    expect(countryOptions).toContainEqual({ value: 'United States', label: 'United States' })
  })

  it('reads well with parts missing', () => {
    expect(formatAddress(lagos)).toBe('12 Admiralty Way, Lekki')
    expect(formatAddress(newYork)).toBe('88 Hudson Street, New York, NY 10013')
  })

  it('never charges US sales tax abroad', () => {
    expect(
      computeTotals([], { method: 'courier', address: { ...lagos, region: 'NY' } }),
    ).toMatchObject({ tax: 0, taxLabel: 'Sales tax' })
  })
})
