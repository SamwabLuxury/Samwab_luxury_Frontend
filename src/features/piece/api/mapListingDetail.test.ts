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

  it('marks a photo staff gave no name or note, so Look closer shows no title (D106)', () => {
    const named = details.gallery[1]?.id
    const photos = kellyListing.piece.media.map((media) =>
      media.id === named ? { ...media, label: 'Clasp' } : { ...media, label: null, caption: null },
    )
    const listing = { ...kellyListing, piece: { ...kellyListing.piece, media: photos } }
    const [first, second] = toPieceDetails(listing, toProduct(listing)).gallery

    expect(first).toMatchObject({ caption: 'Photo 1', untitled: true })
    expect(second?.untitled).toBeUndefined()
    expect(second?.caption).toBe('Clasp')
  })

  it('has no condition map until the API says where flaws are', () => {
    expect(details.marks).toEqual([])
  })
})

describe('drop and materials from the API (F36, E69)', () => {
  it('gives the lot, its drop, the lots either side and the notice', () => {
    const listing = {
      ...kellyListing,
      drop: {
        number: 3,
        name: 'Everyday Classics',
        opens_at: '2026-12-24T00:00:00Z',
        lot_number: 1,
        lot_count: 8,
        previous_lot: 'l8',
        next_lot: 'l2',
      },
      material_notice: {
        materials: ['Crocodile'],
        exotic: true,
        cites_listed: true,
        domestic_only: false,
        notes: [],
      },
    }
    const details = toPieceDetails(listing, toProduct(listing))
    expect(details.lot).toEqual({ number: 1, of: 8 })
    expect(details.drop).toEqual({
      number: 3,
      name: 'Everyday Classics',
      opensAt: '2026-12-24T00:00:00Z',
      previous: 'l8',
      next: 'l2',
    })
    expect(details.notice).toMatch(/^Exotic leather: Crocodile\./)

    const plain = toPieceDetails(kellyListing, toProduct(kellyListing))
    expect(plain.drop).toBeUndefined()
    expect(plain.notice).toBeUndefined()
  })
})
