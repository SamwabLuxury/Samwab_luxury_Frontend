import { describe, expect, it } from 'vitest'
import { toProduct } from '@/features/catalog'
import { kellyListing } from '@/test/fixtures/listings'
import { toPieceDetails } from './mapListingDetail'

describe('toPieceDetails', () => {
  const details = toPieceDetails(kellyListing, toProduct(kellyListing))

  it('builds the gallery from listing photos, in staff order, at page size', () => {
    expect(details.gallery.map((shot) => shot.asset.src)).toEqual([
      'https://res.cloudinary.com/samwab/medium/photo-1.jpg',
      'https://res.cloudinary.com/samwab/medium/photo-2.jpg',
    ])
    expect(details.subtitle).toBe('Kelly 28 · 28 cm · 2019')
    expect(details.specs).toEqual(kellyListing.piece.lot_record)
  })

  it('shows the three most recent sales and the staff’s adjustments', () => {
    expect(details.pricing.comparables.map((sale) => [sale.price, sale.note])).toEqual([
      [14_500, 'Samwab'],
      [14_000, 'Marketplace'],
      [13_100, 'Auction'],
    ])
    expect(details.pricing.adjustments.map((line) => [line.label, line.amount])).toEqual([
      ['Complete set', 300],
      ['Corner wear', -100],
    ])
    expect(details.pricing.headline).toContain('4 sales')
  })

  it('has no condition map until the API says where flaws are', () => {
    expect(details.marks).toEqual([])
  })
})
