/** Static marketing copy and imagery for the home page. */
import { paths } from '@/shared/config'
import { imageAsset } from '@/shared/ui'
import type { PromisePillar } from '../components/PromisePanels'
import type { ServicePanel } from '../components/ServiceSplit'
import type { VaultTile } from '../model/useVaultTiles'

export const trustPoints = [
  'Authenticated by LegitApp',
  'Available worldwide',
  '24-hour returns',
  'Full refund if it’s ever found not genuine',
] as const

/** "Shop the vault": each tile opens the shop already filtered. */
export const vaultTiles: readonly VaultTile[] = [
  {
    id: 'bags',
    label: 'Bags',
    filter: { category: 'bags' },
    image: imageAsset('vault/bags.jpg', 'Black and tan totes', 'mist'),
  },
  {
    id: 'watches',
    label: 'Watches',
    filter: { category: 'watches' },
    image: imageAsset('vault/watches.jpg', 'A watch on a wooden deck', 'wood'),
  },
  {
    id: 'small-leather',
    label: 'Small leather goods',
    filter: { category: 'small-leather-goods' },
    image: imageAsset(
      'vault/small-leather-goods.jpg',
      'A green top-handle bag with a pink pouch',
      'mist',
    ),
  },
  {
    id: 'under-5k',
    label: 'Under $5,000',
    filter: { price: 'under-5000' },
    image: imageAsset('vault/under-5000.jpg', 'Two structured bags on a plinth', 'terracotta'),
  },
  {
    id: 'new-only',
    label: 'New only',
    filter: { condition: 'new' },
    image: imageAsset('vault/new-in.jpg', 'A teal flap bag among leaves', 'slate'),
  },
  {
    id: 'back-in-vault',
    label: 'Back in the vault',
    // Pieces put on sale in the last 7 days (the API's new_this_week).
    filter: { fresh: 'week' },
    image: imageAsset('vault/back-in-the-vault.jpg', 'A burgundy top-handle bag', 'mist'),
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
    image: imageAsset('vault/bags.jpg', 'A black croc-embossed bag beside a tan one', 'mist'),
    caption: 'Alma BB · Nº 0A6 6032',
  },
  {
    id: 'worldwide',
    numeral: 'II',
    eyebrow: 'Delivery',
    short: 'Worldwide',
    title: 'Available worldwide.',
    body: 'Collect from the vault or send your own courier, wherever you are. Every piece leaves sealed, on camera.',
    cta: { label: 'How delivery works', to: paths.trust('channels') },
    image: imageAsset('vault/new-in.jpg', 'A teal flap bag among leaves', 'slate'),
  },
  {
    id: 'returns',
    numeral: 'III',
    eyebrow: 'Buyer to verify',
    short: '24 hours',
    title: '24 hours to be sure.',
    body: 'When it arrives you have 24 hours to say it’s what you were shown. If it isn’t, it goes back and you’re refunded.',
    cta: { label: 'How returns work', to: paths.trust('returns') },
    image: imageAsset('vault/under-5000.jpg', 'Two structured bags on a plinth', 'terracotta'),
  },
]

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
