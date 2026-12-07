/**
 * Placeholder drop schedule until the drops API exists.
 * Its pieces come from the placeholder catalog, with the house photos.
 */
import { getProduct, type Product } from '@/features/catalog'
import type { MediaAsset } from '@/shared/ui'
import type { Drop, TeaserPiece } from '../types'

const pieces = (...ids: string[]): Product[] => ids.map((id) => getProduct(id))

const imageOf = (id: string): MediaAsset => getProduct(id).image

/** The drop currently on sale. */
export const currentDrop: Drop = {
  number: 3,
  title: 'Everyday Classics',
  phase: 'live',
  opensAt: '2026-11-26T18:00:00-06:00',
  closesAt: '2026-11-29T23:59:00-06:00',
  pieces: pieces(
    'kelly-28-gold-togo',
    'constance-24-etoupe',
    'datejust-36-jubilee',
    'speedy-25-bandouliere',
    'picotin-lock-18',
    'submariner-date-2015',
    'garden-party-36-toile',
    'tank-must-small',
  ),
}

/** The next drop: teased, then opened to the list a day early. */
export const nextDrop: Drop = {
  number: 4,
  title: 'After Hours',
  phase: 'teaser',
  opensAt: '2026-12-03T18:00:00-06:00',
  closesAt: '2026-12-06T23:59:00-06:00',
  pieces: pieces(
    'yacht-master-40-everose',
    'jodie-mini-bordeaux',
    'herbag-31-vert',
    'coco-handle-caviar',
  ),
}

/** Highlights shown on the recap once the current drop closes, as art-directed in the design. */
export const recapPieces: readonly Product[] = pieces(
  'kelly-28-gold-togo',
  'birkin-30-noir-togo',
  'speedy-25-bandouliere',
  'santos-medium-steel',
).map((piece) => ({ ...piece, status: 'sold' }))

/** Blurred previews for the teaser ("What's under the cloth"), as art-directed in the design. */
export const teaserPieces: readonly TeaserPiece[] = [
  imageOf('birkin-30-noir-togo'),
  imageOf('datejust-36-jubilee'),
  imageOf('classic-flap-medium'),
  imageOf('jodie-mini-bordeaux'),
].map((image, index) => ({ id: `teaser-${index + 1}`, image: { ...image, alt: 'Covered piece' } }))

/** Preview strip for the next drop ("Opens Thursday, 18:00."), as art-directed in the design. */
export const nextDropPreview: readonly MediaAsset[] = [
  imageOf('jodie-mini-bordeaux'),
  imageOf('yacht-master-40-everose'),
  imageOf('garden-party-36-toile'),
  imageOf('santos-medium-steel'),
]
