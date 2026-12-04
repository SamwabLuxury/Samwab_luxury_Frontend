/**
 * Placeholder drop schedule until the drops API exists.
 * Image files live in /public/images; missing files fall back to their tone.
 */
import { getProduct, type Product } from '@/features/catalog'
import { imageAsset, type MediaAsset } from '@/shared/ui'
import type { Drop, TeaserPiece } from '../types'

/** The house's own photos, shown on the placeholder pieces in turn. */
const photos: readonly MediaAsset[] = [
  imageAsset('home/birkin-red-togo.jpg', 'A red Birkin with gold hardware', 'mist'),
  imageAsset('home/birkin-navy-epsom.jpg', 'A navy Birkin in Epsom leather', 'slate'),
  imageAsset('home/birkin-coral-croc.jpg', 'A coral crocodile Birkin', 'mist'),
  imageAsset('home/lady-dior-burgundy.jpg', 'A burgundy patent Lady Dior', 'mist'),
  imageAsset(
    'home/speedy-monogram-chain.jpg',
    'A monogram Louis Vuitton bag on a gold chain',
    'wine',
  ),
  imageAsset('home/chanel-mini-lilac.jpg', 'A lilac quilted Chanel mini with a top handle', 'mist'),
  imageAsset('home/chanel-flap-black.jpg', 'A black caviar Chanel Classic Flap', 'mist'),
  imageAsset('home/chanel-flap-red.jpg', 'A red caviar Chanel Classic Flap', 'mist'),
  imageAsset('home/birkin-gold-togo.jpg', 'A tan Birkin with gold hardware', 'mist'),
  imageAsset('home/birkin-black-croc.jpg', 'A black crocodile Birkin', 'wine'),
]

const photo = (index: number): MediaAsset => photos[index % photos.length]!

/** Every placeholder piece the drops show, each given one photo for good (in this order). */
const dropPieceIds = [
  'kelly-28-gold-togo',
  'constance-24-etoupe',
  'datejust-36-jubilee',
  'speedy-25-bandouliere',
  'picotin-lock-18',
  'submariner-date-2015',
  'garden-party-36-toile',
  'tank-must-small',
  'yacht-master-40-everose',
  'jodie-mini-bordeaux',
  'herbag-31-vert',
  'coco-handle-caviar',
  'birkin-30-noir-togo',
  'santos-medium-steel',
] as const

/**
 * A placeholder drop piece with its house photo, so the home page and the piece's own page show
 * the same picture. Any other piece is returned as it is.
 */
export function withHousePhoto(product: Product): Product {
  const index = (dropPieceIds as readonly string[]).indexOf(product.id)
  return index === -1 ? product : { ...product, image: photo(index) }
}

const pieces = (...ids: (typeof dropPieceIds)[number][]): Product[] =>
  ids.map((id) => withHousePhoto(getProduct(id)))

/** The drop currently on sale. */
export const currentDrop: Drop = {
  number: 3,
  title: 'Everyday Classics',
  phase: 'live',
  opensAt: '2026-11-26T18:00:00',
  closesAt: '2026-11-29T23:59:00',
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
  opensAt: '2026-12-03T18:00:00',
  closesAt: '2026-12-06T23:59:00',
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
export const teaserPieces: readonly TeaserPiece[] = [photo(9), photo(1), photo(6), photo(3)].map(
  (image, index) => ({ id: `teaser-${index + 1}`, image: { ...image, alt: 'Covered piece' } }),
)

/** Preview strip for the next drop ("Opens Thursday, 18:00."), as art-directed in the design. */
export const nextDropPreview: readonly MediaAsset[] = [photo(3), photo(5), photo(7), photo(8)]

export const heroImages = {
  live: imageAsset(
    'hero/everyday-classics.jpg',
    'Two structured handbags among dried pampas',
    'terracotta',
  ),
  teaser: imageAsset('hero/teaser.jpg', 'A covered piece, out of focus', 'stone'),
  earlyAccess: imageAsset('hero/early-access.jpg', 'A rose-gold watch face on wood', 'wood'),
  recap: imageAsset('hero/recap.jpg', 'A handbag carried over a shoulder', 'wood'),
} as const
