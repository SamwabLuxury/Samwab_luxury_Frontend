/** Static marketing copy and imagery for the home page. */
import { paths } from '@/shared/config'
import { imageAsset } from '@/shared/ui'
import type { PromisePillar } from '../components/PromisePanels'
import type { PromiseStep } from '../components/PromiseList'
import type { ServicePanel } from '../components/ServiceSplit'
import type { VaultTile } from '../model/useVaultTiles'

export const trustPoints = [
  'Authenticated by LegitApp',
  'Ships within the United States',
  '12 hours to ask for a return',
  'Full refund if it’s ever found not genuine',
] as const

/** The photo behind the opening banner, for each phase of the drops. */
export const heroImages = {
  live: imageAsset(
    'home/speedy-monogram-chain.jpg',
    'A monogram Louis Vuitton bag on a gold chain',
    'wine',
  ),
  teaser: imageAsset('home/birkin-black-croc.jpg', 'A covered piece, out of focus', 'stone'),
  earlyAccess: imageAsset('home/birkin-navy-epsom.jpg', 'A navy Birkin in Epsom leather', 'slate'),
  recap: imageAsset('home/birkin-red-togo.jpg', 'A red Birkin with gold hardware', 'mist'),
} as const
/** "Shop the vault": each tile opens the shop already filtered. */
export const vaultTiles: readonly VaultTile[] = [
  {
    id: 'bags',
    label: 'Bags',
    filter: { category: 'bags' },
    image: imageAsset('home/birkin-red-togo.jpg', 'A red Birkin with gold hardware', 'mist'),
  },
  {
    id: 'watches',
    label: 'Watches',
    filter: { category: 'watches' },
    image: imageAsset('home/birkin-coral-croc.jpg', 'A watch on a wooden deck', 'wood'),
  },
  {
    id: 'small-leather',
    label: 'Small leather goods',
    filter: { category: 'small-leather-goods' },
    image: imageAsset(
      'home/chanel-mini-lilac.jpg',
      'A lilac quilted Chanel mini with a top handle',
      'mist',
    ),
  },
  {
    id: 'under-5k',
    label: 'Under $5,000',
    filter: { price: 'under-5000' },
    image: imageAsset(
      'home/speedy-monogram-chain.jpg',
      'A monogram Louis Vuitton bag on a gold chain',
      'wine',
    ),
  },
  {
    id: 'new-only',
    label: 'New only',
    filter: { condition: 'new' },
    image: imageAsset('home/birkin-navy-epsom.jpg', 'A navy Birkin in Epsom leather', 'slate'),
  },
  {
    id: 'back-in-vault',
    label: 'Back in the vault',
    // Pieces put on sale in the last 7 days (the API's new_this_week).
    filter: { fresh: 'week' },
    image: imageAsset('home/lady-dior-burgundy.jpg', 'A burgundy patent Lady Dior', 'mist'),
  },
]

/** "Our promise": the three things every purchase comes with. */
export const promisePillars: readonly PromisePillar[] = [
  {
    id: 'authenticated',
    numeral: 'I',
    eyebrow: 'Authentication',
    short: 'LegitApp',
    title: 'Authenticated by LegitApp.',
    body: 'If it’s listed, it has passed. Move over the photo, or tap it, to look closer at the bag and its tag.',
    cta: { label: 'How we check', to: paths.trust('how-we-check') },
    image: imageAsset('home/birkin-coral-croc.jpg', 'A coral crocodile Birkin', 'mist'),
  },
  {
    id: 'delivery',
    numeral: 'II',
    eyebrow: 'Delivery',
    short: 'Across the US',
    title: 'Ships within the United States.',
    body: 'Kept in our Illinois vault. Collect it in person or send your own courier. Every piece leaves sealed, on camera.',
    cta: { label: 'How delivery works', to: paths.trust('channels') },
    image: imageAsset('home/chanel-flap-black.jpg', 'A black caviar Chanel Classic Flap', 'mist'),
  },
  {
    id: 'returns',
    numeral: 'III',
    eyebrow: 'Buyer to verify',
    short: '12 hours',
    title: '12 hours to be sure.',
    body: 'When it arrives you have 12 hours to ask for a return. If it isn’t what you were shown, tell us, and if we agree it goes back and you’re refunded.',
    cta: { label: 'How returns work', to: paths.trust('returns') },
    // F28: the designer's artwork for promise III.
    image: imageAsset('home/promise-hourglass.jpg', 'A brass hourglass, its sand running', 'stone'),
    artwork: true,
  },
]

/** "Our promise" on phones: what happens to every piece, in order (Figma 01 · mobile). */
export const promiseSteps: readonly PromiseStep[] = [
  {
    id: 'sealed',
    title: 'Received and sealed',
    body: 'Every piece arrives under a numbered seal and is opened on camera at our Illinois vault.',
  },
  {
    id: 'graded',
    title: 'Graded, every mark photographed',
    body: 'We grade it from New to Fair and photograph every mark, so what you see is what arrives.',
  },
  {
    // The Figma names Entrupy; Samwab authenticates with LegitApp (owners' decision).
    id: 'checked',
    title: 'Checked by LegitApp, with a certificate',
    body: 'LegitApp authenticates every piece before it is listed. Its certificate goes with the passport.',
  },
  {
    id: 'insured',
    title: 'Insured in our vault until it ships',
    body: 'It stays insured in our Illinois vault until you collect it or your courier picks it up.',
  },
  {
    id: 'refund',
    title: 'A full refund if it’s ever found not genuine',
    body: 'If a piece we sold is ever found not to be genuine, you get every cent back.',
  },
]

export const promiseImage = imageAsset(
  'home/chanel-flap-black.jpg',
  'A black caviar Chanel Classic Flap',
  'mist',
)

export const servicePanels: readonly ServicePanel[] = [
  {
    id: 'sell',
    eyebrow: 'Sell with us',
    title: 'Send a piece in.',
    cta: { label: 'Start in ten minutes', href: '/sell-with-us' },
    image: imageAsset('home/birkin-gold-togo.jpg', 'A tan Birkin with gold hardware', 'mist'),
  },
  {
    id: 'verify',
    eyebrow: 'Verify a piece',
    title: 'Check any passport.',
    cta: { label: 'Check a passport', href: '/verify' },
    image: imageAsset('home/birkin-black-croc.jpg', 'A black crocodile Birkin', 'wine'),
  },
]
