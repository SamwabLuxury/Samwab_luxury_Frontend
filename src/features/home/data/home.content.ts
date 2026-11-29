/** Static marketing copy and imagery for the home page. */
import { imageAsset } from '@/shared/ui'
import type { PromiseStep } from '../components/AuthenticationSection'
import type { ServicePanel } from '../components/ServiceSplit'
import type { CarouselTile } from '../components/VaultCarousel'

export const trustPoints = [
  'Every piece passported',
  'Checked by Entrupy',
  'Insured & vaulted',
  'Full refund if it’s ever found not genuine',
] as const

export const vaultTiles: readonly CarouselTile[] = [
  {
    id: 'bags',
    label: 'Bags',
    href: '#vault-bags',
    image: imageAsset('vault/bags.jpg', 'Black and tan totes', 'mist'),
  },
  {
    id: 'watches',
    label: 'Watches',
    href: '#vault-watches',
    image: imageAsset('vault/watches.jpg', 'A watch on a wooden deck', 'wood'),
  },
  {
    id: 'small-leather',
    label: 'Small leather goods',
    href: '#vault-small-leather',
    image: imageAsset(
      'vault/small-leather-goods.jpg',
      'A green top-handle bag with a pink pouch',
      'mist',
    ),
  },
  {
    id: 'under-5k',
    label: 'Under $5,000',
    href: '#vault-under-5k',
    image: imageAsset('vault/under-5000.jpg', 'Two structured bags on a plinth', 'terracotta'),
  },
  {
    id: 'new-in',
    label: 'New in',
    href: '#vault-new-in',
    image: imageAsset('vault/new-in.jpg', 'A teal flap bag among leaves', 'slate'),
  },
  {
    id: 'back-in-vault',
    label: 'Back in the vault',
    href: '#vault-returns',
    image: imageAsset('vault/back-in-the-vault.jpg', 'A burgundy top-handle bag', 'mist'),
  },
]

export const authenticationSteps: readonly PromiseStep[] = [
  {
    id: 'received',
    title: 'Received and sealed',
    body: 'Every piece arrives at our vault in a tamper-evident seal and is logged against its passport number.',
  },
  {
    id: 'graded',
    title: 'Graded, every mark photographed',
    body: 'Specialists grade condition and photograph every scuff, so what you see is exactly what arrives.',
  },
  {
    id: 'entrupy',
    title: 'Checked by Entrupy, with a certificate',
    body: 'Each piece is independently verified by Entrupy and ships with its certificate.',
  },
  {
    id: 'insured',
    title: 'Insured in our vault until it ships',
    body: 'Pieces stay fully insured in climate-controlled storage until they leave for their new owner.',
  },
  {
    id: 'refund',
    title: 'A full refund if it’s ever found not genuine',
    body: 'Our guarantee has no expiry. If a piece is ever found not genuine, you get every penny back.',
  },
]

export const authenticationImage = imageAsset(
  'home/authentication.jpg',
  'Structured leather bags with riveted straps on a shelf',
  'stone',
)

export const servicePanels: readonly ServicePanel[] = [
  {
    id: 'sell',
    eyebrow: 'Selling?',
    title: 'Send a piece in.',
    cta: { label: 'Start a submission', href: '/sell' },
    image: imageAsset('home/send-a-piece.jpg', 'Three leather bags laid flat', 'mist'),
  },
  {
    id: 'verify',
    eyebrow: 'Verify a piece',
    title: 'Check any passport.',
    cta: { label: 'Check a passport', href: '/verify' },
    image: imageAsset('home/check-a-passport.jpg', 'A watch on a dark plinth', 'wine'),
  },
]
