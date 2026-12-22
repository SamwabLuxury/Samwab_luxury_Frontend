import { describe, expect, it } from 'vitest'
import { kellyListing } from '@/test/fixtures/listings'
import { toProduct } from './mapListing'

describe('toProduct', () => {
  it('maps an API listing onto the app’s product', () => {
    expect(toProduct(kellyListing)).toEqual({
      id: kellyListing.id,
      passportNumber: '0042 17',
      passportCode: 'K28-0042',
      itemCode: null,
      featured: false,
      name: 'Kelly 28, Gold Togo',
      designer: 'Hermès',
      grade: 'Excellent',
      checkedBy: 'Samwab',
      keeper: 'samwab',
      custody: '',
      vaultLocation: null,
      category: 'bags',
      year: 2019,
      price: 14_200, // cents → dollars
      currency: 'USD',
      fairPrice: { low: 13_100, high: 15_600 },
      provenance: 'In vault',
      inclusions: 'Box, dust bag and receipt',
      status: 'available',
      // Not held by anyone's checkout (E68).
      reservedUntil: null,
      addedAt: '2026-11-20T10:00:00Z',
      // The first listing photo by staff order, at grid size, with every size for sharp screens.
      image: {
        src: 'https://res.cloudinary.com/samwab/thumb/photo-1.jpg',
        srcSet:
          'https://res.cloudinary.com/samwab/thumb/photo-1.jpg 400w, https://res.cloudinary.com/samwab/medium/photo-1.jpg 1200w, https://res.cloudinary.com/samwab/zoom/photo-1.jpg 2400w',
        alt: 'Kelly 28, Gold Togo, listing photo 1',
        tone: 'stone',
      },
    })
  })

  it('copes with the fields sellers and staff leave empty', () => {
    const product = toProduct({
      ...kellyListing,
      status: 'sold',
      fulfilment: 'from_home',
      price_explainer: null,
      piece: {
        ...kellyListing.piece,
        condition_grade: '',
        authentication_basis: '',
        production_year: null,
        passport_number: null,
        media: [],
        lot_record: [],
      },
    })

    expect(product).toMatchObject({
      status: 'sold',
      keeper: 'partner',
      checkedBy: 'Verified',
      // Not graded yet: no grade at all, never a guessed "Excellent".
      grade: null,
      year: null,
      passportNumber: '',
      fairPrice: { low: 14_200, high: 14_200 },
      image: { src: '' },
    })
  })

  it('carries the item code and the featured flag shop cards show (build E28)', () => {
    const product = toProduct({
      ...kellyListing,
      is_featured: true,
      piece: { ...kellyListing.piece, item_code: 'SW-0003' },
    })
    expect(product).toMatchObject({ itemCode: 'SW-0003', featured: true })
  })
})
