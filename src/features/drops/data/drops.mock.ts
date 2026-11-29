/**
 * Placeholder drop schedule until the drops API exists, filled with real stock.
 * Image files live in /public/images; missing files fall back to their tone.
 */
import { getProduct, type Product } from '@/features/catalog'
import { imageAsset, type MediaAsset } from '@/shared/ui'
import type { Drop, TeaserPiece } from '../types'

const pieces = (...ids: string[]): Product[] => ids.map((id) => getProduct(id))

/** The drop currently on sale. */
export const currentDrop: Drop = {
  number: 3,
  title: 'Everyday Classics',
  phase: 'live',
  opensAt: '2026-11-26T18:00:00',
  pieces: pieces(
    'alma-bb-red-vernis',
    'saddle-bag-oblique',
    'shopping-tote-quilted-black',
    'wallet-on-chain-light-blue',
    'josephine-pm-mini-lin',
    'cabas-piano-monogram',
    'viennois-wallet-monogram',
    'sarah-wallet-damier-azur',
  ),
}

/** The next drop: teased, then opened to the list a day early. */
export const nextDrop: Drop = {
  number: 4,
  title: 'After Hours',
  phase: 'teaser',
  opensAt: '2026-12-03T18:00:00',
  pieces: pieces(
    'vanity-top-handle-black',
    'reissue-255-mini-grey',
    'lady-lock-python',
    'twist-epi-pink',
  ),
}

/** Highlights shown on the recap once the current drop closes, as art-directed in the design. */
export const recapPieces: readonly Product[] = pieces(
  'alma-bb-red-vernis',
  'saddle-bag-oblique',
  'shopping-tote-quilted-black',
  'josephine-pm-mini-lin',
).map((piece) => ({ ...piece, status: 'sold' }))

const imageOf = (id: string): MediaAsset => getProduct(id).image

/** Blurred previews for the teaser ("What's under the cloth"), as art-directed in the design. */
export const teaserPieces: readonly TeaserPiece[] = [
  imageOf('vanity-top-handle-black'),
  imageOf('reissue-255-mini-grey'),
  imageOf('lady-lock-python'),
  imageOf('twist-epi-pink'),
].map((image, index) => ({ id: `teaser-${index + 1}`, image: { ...image, alt: 'Covered piece' } }))

/** Preview strip for the next drop ("Opens Thursday, 18:00."), as art-directed in the design. */
export const nextDropPreview: readonly MediaAsset[] = [
  imageOf('vanity-top-handle-black'),
  imageOf('reissue-255-mini-grey'),
  imageOf('lady-lock-python'),
  imageOf('twist-epi-pink'),
]

export const heroImages = {
  teaser: imageAsset('hero/teaser.webp', 'A covered piece, out of focus', 'stone'),
  earlyAccess: imageAsset('hero/early-access.webp', 'A rose-gold watch face on wood', 'wood'),
  recap: imageAsset('hero/recap.webp', 'A handbag carried over a shoulder', 'wood'),
} as const
