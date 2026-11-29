/** API answers for tests, shaped like the examples in the API reference. */
import type { ListingDetailDto, MediaDto } from '@/features/catalog'

const photo = (n: number, kind: MediaDto['kind'] = 'listing'): MediaDto => ({
  id: `media-${kind}-${n}`,
  url: `https://res.cloudinary.com/samwab/photo-${n}.jpg`,
  sizes: {
    thumb: `https://res.cloudinary.com/samwab/thumb/photo-${n}.jpg`,
    medium: `https://res.cloudinary.com/samwab/medium/photo-${n}.jpg`,
    zoom: `https://res.cloudinary.com/samwab/zoom/photo-${n}.jpg`,
  },
  kind,
  label: null,
  caption: null,
  alt: `Kelly 28, Gold Togo, listing photo ${n}`,
  sort_order: n,
})

export const kellyListing: ListingDetailDto = {
  id: '01a21d37-a6d3-70be-abdc-628f6dfdd4ce',
  piece: {
    id: '01a21d37-a6c8-7255-a129-aef620ee3295',
    title: 'Kelly 28, Gold Togo',
    description: 'Retourne Kelly in Gold Togo with palladium hardware.',
    brand: { id: 'brand-hermes', name: 'Hermès', slug: 'hermes' },
    category: { id: 'cat-bags', parent_id: null, name: 'Bags', slug: 'bags' },
    product_model: {
      id: 'model-kelly-28',
      brand_id: 'brand-hermes',
      category_id: 'cat-bags',
      name: 'Kelly 28',
      slug: 'kelly-28',
      era_from: null,
      era_to: null,
    },
    department: 'women',
    size_label: '28 cm',
    production_year: 2019,
    attributes: {},
    condition_grade: 'excellent',
    verification_status: 'verified',
    authentication_basis: 'samwab_checked',
    custody_status: 'in_vault',
    media: [photo(2), photo(1), photo(1, 'condition')],
    lot_record: [
      { label: 'Maker', value: 'Hermès' },
      { label: 'Comes with', value: 'Box, dust bag and receipt' },
    ],
    passport_code: 'K28-0042',
    passport_number: '0042 17',
  },
  fulfilment: 'from_vault',
  ask: { amount: 1_420_000, currency: 'USD' },
  status: 'live',
  reservable: false,
  reserved_until: null,
  verification_label: 'verified',
  published_at: '2026-11-20T10:00:00Z',
  expires_at: null,
  sold_at: null,
  price_explainer: {
    recent_sales: {
      grade: 'excellent',
      days: 365,
      count: 4,
      low: { amount: 1_310_000, currency: 'USD' },
      high: { amount: 1_560_000, currency: 'USD' },
      median: { amount: 1_400_000, currency: 'USD' },
      sales: [
        { sold_on: '2026-03-02', price: { amount: 1_310_000, currency: 'USD' }, source: 'auction' },
        { sold_on: '2026-09-14', price: { amount: 1_450_000, currency: 'USD' }, source: 'samwab' },
        {
          sold_on: '2026-06-21',
          price: { amount: 1_400_000, currency: 'USD' },
          source: 'marketplace',
        },
        { sold_on: '2025-12-01', price: { amount: 1_560_000, currency: 'USD' }, source: 'auction' },
      ],
    },
    adjustments: [
      { label: 'Complete set', direction: 'add', amount: { amount: 30_000, currency: 'USD' } },
      { label: 'Corner wear', direction: 'subtract', amount: { amount: 10_000, currency: 'USD' } },
    ],
  },
}
