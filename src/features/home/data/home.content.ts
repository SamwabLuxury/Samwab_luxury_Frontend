/** Static marketing copy and imagery for the home page. */
import { imageAsset } from '@/shared/ui'
import type { PromiseStep } from '../components/AuthenticationSection'
import type { CarouselTile } from '../components/VaultCarousel'

export const trustPoints = [
  'Authenticated by LegitApp',
  'Available worldwide',
  '24-hour returns',
  'Full refund if it’s ever found not genuine',
] as const

export const vaultTiles: readonly CarouselTile[] = [
  {
    id: 'bags',
    label: 'Bags',
    href: '/shop',
    image: imageAsset(
      'products/brooklyn-mm-damier-ebene.webp',
      'A Damier Ebene messenger bag',
      'mist',
    ),
  },
  {
    id: 'small-leather',
    label: 'Small leather goods',
    href: '/shop',
    image: imageAsset('products/viennois-wallet-monogram.webp', 'A monogram wallet', 'wine'),
  },
  {
    id: 'under-5k',
    label: 'Under $5,000',
    href: '/shop',
    image: imageAsset('products/cabata-nano-teal.webp', 'A teal nano tote', 'mist'),
  },
  {
    id: 'new-in',
    label: 'New in',
    href: '/shop',
    image: imageAsset('products/lucia-maiolica.webp', 'A maiolica-print top-handle bag', 'mist'),
  },
]

export const authenticationSteps: readonly PromiseStep[] = [
  {
    id: 'authenticated',
    title: 'Authenticated before it’s listed',
    body: 'If a piece is on the site, LegitApp has already authenticated it.',
  },
  {
    id: 'graded',
    title: 'Graded, New to Fair',
    body: 'Every listing shows the grade, so you know the condition before you buy.',
  },
  {
    id: 'courier',
    title: 'Available worldwide, by your own courier',
    body: 'Your courier collects in Illinois, USA, and delivers wherever you are.',
  },
  {
    id: 'returns',
    title: '24 hours to change your mind',
    body: 'From delivery. Returns go back to the same Illinois address.',
  },
  {
    id: 'refund',
    title: 'A full refund if it’s ever found not genuine',
    body: 'Our guarantee has no expiry. If a piece is ever found not genuine, you get every penny back.',
  },
]

export const authenticationImage = imageAsset(
  'home/authentication.webp',
  'Structured leather bags with riveted straps on a shelf',
  'stone',
)
