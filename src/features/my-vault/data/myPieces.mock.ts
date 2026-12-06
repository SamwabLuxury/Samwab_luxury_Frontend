/**
 * Placeholder answer of GET /api/v1/me/pieces/ for the demo member, in the API's own shape, so
 * mock mode and tests go through the same mapping as the real list.
 */
import type { MediaDto } from '@/features/catalog'
import type { MyPieceDto } from '../api/myPiecesApi'

const photo = (file: string, alt: string): MediaDto => ({
  id: file,
  url: `/images/home/${file}`,
  sizes: {
    thumb: `/images/home/${file}`,
    medium: `/images/home/${file}`,
    zoom: `/images/home/${file}`,
  },
  kind: 'listing',
  label: null,
  caption: null,
  alt,
  sort_order: 0,
})

export const samplePieces: readonly MyPieceDto[] = [
  {
    piece: {
      id: 'kelly-28-gold-togo',
      title: 'Kelly 28, Gold Togo',
      brand: { name: 'Hermès', slug: 'hermes' },
      condition_grade: 'excellent',
      verification_status: 'verified',
      media: [photo('birkin-red-togo.jpg', 'Kelly 28, Gold Togo, listing photo 1')],
      passport_number: '0042 17',
      vault_location: 'Vault 1 · shelf 14-B',
    },
    order_id: '2611-0042',
    order_number: '2611-0042',
    listing_id: 'kelly-28-gold-togo',
    price: { amount: 1_420_000, currency: 'USD' },
    bought_at: '2026-11-18T10:42:00Z',
    where: 'in_vault',
    where_label: 'In Vault 1 · shelf 14-B, kept for you',
    next_step: 'book_courier',
  },
  {
    piece: {
      id: 'constance-24-etoupe',
      title: 'Constance 24, Etoupe',
      brand: { name: 'Hermès', slug: 'hermes' },
      condition_grade: 'very_good',
      verification_status: 'verified',
      media: [photo('birkin-gold-togo.jpg', 'Constance 24, Etoupe, listing photo 1')],
      passport_number: '0038 02',
      vault_location: null,
    },
    order_id: '2609-0007',
    order_number: '2609-0007',
    listing_id: 'constance-24-etoupe',
    price: { amount: 1_180_000, currency: 'USD' },
    bought_at: '2026-09-02T15:10:00Z',
    where: 'with_courier',
    where_label: 'With your courier',
    next_step: 'none',
  },
]
