/** What Samwab is building next. Nothing here is available yet, and the page says so. */
import { imageAsset } from '@/shared/ui'
import type { Place } from '../lib/world'

export type ComingSoonId = 'sell' | 'authenticate' | 'auction' | 'consign' | 'match'

export interface ComingSoonSlide {
  id: ComingSoonId
  label: string
  title: string
  body: string
  /** How to use the illustration. */
  hint: string
}

export const comingSoonSlides: readonly ComingSoonSlide[] = [
  {
    id: 'sell',
    label: 'Sell',
    title: 'Sell your own pieces.',
    body: 'Sellers will list their bags and accessories on Samwab and follow each one from photograph to sale.',
    hint: 'Choose a step to see it.',
  },
  {
    id: 'authenticate',
    label: 'Our authentication',
    title: 'Authentication, by Samwab.',
    body: 'Our own checks, built into this site: a piece goes in, and its result comes back on its own page.',
    hint: 'Choose what to look at.',
  },
  {
    id: 'auction',
    label: 'Auctions',
    title: 'Bid for the rare ones.',
    body: 'Timed auctions for pieces worth competing for, with every bid in the open.',
    hint: 'Try a bid. This is only an example.',
  },
  {
    id: 'consign',
    label: 'Consignment',
    title: 'Consign it. We do the rest.',
    body: 'Send a piece in and stay its owner. We photograph it, list it and sell it for you.',
    hint: 'Follow a piece along the way.',
  },
  {
    id: 'match',
    label: 'Nearest match',
    title: 'Matched with the nearest buyer.',
    body: 'When someone consigns a piece, our platform will look around the world and connect it with the nearest buyer.',
    hint: 'Click anywhere on the map, or choose a city, to place a piece.',
  },
]

export const sellSteps = [
  { title: 'Photograph', body: 'Front, back, inside and the details.' },
  { title: 'Price', body: 'See what similar pieces go for, then choose.' },
  { title: 'List', body: 'It goes live, and you follow every offer.' },
] as const

export const authenticatePhoto = imageAsset(
  'products/saddle-bag-oblique.webp',
  'A Dior Saddle bag',
  'wine',
)

/** Areas to look at on the photo; positions are percentages. */
export const authenticateAreas = [
  { name: 'Material', x: 48, y: 44 },
  { name: 'Hardware', x: 60, y: 66 },
  { name: 'Stitching', x: 32, y: 54 },
  { name: 'Tags', x: 86, y: 58 },
] as const

export const auctionPhoto = imageAsset(
  'products/lady-lock-python.webp',
  'A Gucci Lady Lock bag',
  'wine',
)
export const AUCTION_START = 1_000
export const AUCTION_STEP = 100

export const consignSteps = [
  { title: 'You send it', body: 'By courier, with a reference.' },
  { title: 'We check it', body: 'Authenticated and graded.' },
  { title: 'We list it', body: 'Photographed and priced with you.' },
  { title: 'It sells', body: 'To a buyer anywhere.' },
  { title: 'You’re paid', body: 'After the return window closes.' },
] as const

/** Made-up buyers, to show how matching will work. */
export const exampleBuyers: readonly Place[] = [
  { name: 'New York', latitude: 40.7, longitude: -74 },
  { name: 'São Paulo', latitude: -23.5, longitude: -46.6 },
  { name: 'London', latitude: 51.5, longitude: -0.1 },
  { name: 'Lagos', latitude: 6.5, longitude: 3.4 },
  { name: 'Dubai', latitude: 25.2, longitude: 55.3 },
  { name: 'Singapore', latitude: 1.35, longitude: 103.8 },
  { name: 'Tokyo', latitude: 35.7, longitude: 139.7 },
  { name: 'Sydney', latitude: -33.9, longitude: 151.2 },
]

/** Where a piece can be placed without the map. */
export const examplePieces: readonly Place[] = [
  { name: 'Chicago', latitude: 41.9, longitude: -87.6 },
  { name: 'Accra', latitude: 5.6, longitude: -0.2 },
  { name: 'Paris', latitude: 48.9, longitude: 2.4 },
  { name: 'Mumbai', latitude: 19.1, longitude: 72.9 },
]
