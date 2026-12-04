import { imageAsset, type MediaAsset } from '@/shared/ui'

export type TrustTopicId = 'how-we-check' | 'grading' | 'returns' | 'channels' | 'not-affiliated'

export interface TrustTopic {
  id: TrustTopicId
  /** Card title in "More from the trust centre". */
  name: string
  /** One line for the card. */
  teaser: string
  title: string
  intro: string
  image: MediaAsset
}

export const trustTopics: readonly TrustTopic[] = [
  {
    id: 'how-we-check',
    name: 'How we check every piece',
    teaser: 'Twice, by our reviewer and by LegitApp.',
    title: 'How we check every piece.',
    intro:
      'Twice, before it’s ever offered: by our reviewer at Vault 1, and by LegitApp, independently.',
    image: imageAsset('home/authentication.jpg', 'Structured bags on a shelf', 'stone'),
  },
  {
    id: 'grading',
    name: 'Grading scale',
    teaser: 'New to Fair, with photographs of each.',
    title: 'Grading scale, New to Fair.',
    intro:
      'One grade for every piece, decided by a person, with every mark photographed so you see it before you buy.',
    image: imageAsset('home/send-a-piece.jpg', 'Leather bags laid flat', 'mist'),
  },
  {
    id: 'returns',
    name: 'Returns',
    teaser: '24 hours to change your mind; 14 days if it isn’t as described.',
    title: 'Returns.',
    intro:
      'Two clocks, both plain: one if you change your mind, one if a piece isn’t what we said it was.',
    image: imageAsset('home/authentication.jpg', 'Bags on a shelf', 'stone'),
  },
  {
    id: 'channels',
    name: 'Official channels',
    teaser: 'Our only website, our real accounts.',
    title: 'Official channels.',
    intro:
      'If it isn’t on this list, it isn’t us. Check here before you pay, share a passport, or message anyone claiming to be Samwab.',
    image: imageAsset('home/check-a-passport.jpg', 'A watch on a dark plinth', 'wine'),
  },
  {
    id: 'not-affiliated',
    name: 'Not affiliated',
    teaser: 'We aren’t connected to any house we sell.',
    title: 'Not affiliated with any house.',
    intro:
      'We sell pieces made by the great houses. We are not one of them, and they don’t endorse us.',
    image: imageAsset('vault/bags.jpg', 'Black and tan croc totes', 'mist'),
  },
]

export function findTrustTopic(id: string): TrustTopic | undefined {
  return trustTopics.find((topic) => topic.id === id)
}

export const checkSteps = [
  {
    title: 'Sealed and received',
    body: 'Under a numbered seal, opened on camera at Vault 1.',
    image: imageAsset('vault/small-leather-goods.jpg', 'Arrival', 'mist'),
  },
  {
    title: 'Looked over by our reviewer',
    body: 'Materials, making, markings and paperwork.',
    image: imageAsset('hero/everyday-classics.jpg', 'Review', 'terracotta'),
  },
  {
    title: 'Checked by LegitApp',
    body: 'Independently, with a certificate on file.',
    image: imageAsset('home/check-a-passport.jpg', 'LegitApp', 'wine'),
  },
  {
    title: 'Graded in five steps, New to Fair',
    body: 'Every mark photographed, so you see it first.',
    image: imageAsset('home/send-a-piece.jpg', 'Grading', 'mist'),
  },
  {
    title: 'Passported and kept insured',
    body: 'Each step stamped on it as it happens.',
    image: imageAsset('vault/bags.jpg', 'Passported', 'mist'),
  },
] as const

export const checkAreas = [
  { title: 'Materials', body: 'Leather, canvas, metal and how they age.' },
  { title: 'Making', body: 'Stitching, edges, construction.' },
  { title: 'Markings', body: 'Stamps, codes and their placement.' },
  { title: 'Paperwork', body: 'Cards, receipts and boxes, where they exist.' },
  { title: 'Ownership', body: 'Where it came from, and who held it.' },
  { title: 'Condition', body: 'Every mark, photographed and graded.' },
] as const

export const grades = [
  {
    name: 'New',
    body: 'No signs of use, protective film or tags may remain.',
    images: ['vault/bags.jpg', 'products/santos-medium-steel.jpg', 'hero/recap.jpg'],
  },
  {
    name: 'Excellent',
    body: 'Faint wear visible only on close inspection.',
    images: ['home/send-a-piece.jpg', 'home/authentication.jpg', 'home/check-a-passport.jpg'],
  },
  {
    name: 'Very good',
    body: 'Light wear on corners, handles or hardware; no repairs needed.',
    images: [
      'vault/small-leather-goods.jpg',
      'products/speedy-25-bandouliere.jpg',
      'products/lady-dior-medium.jpg',
    ],
  },
  {
    name: 'Good',
    body: 'Visible wear, possible restoration, fully functional.',
    images: ['products/jodie-mini-bordeaux.jpg', 'hero/recap.jpg', 'vault/watches.jpg'],
  },
  {
    name: 'Fair',
    body: 'Heavy wear or restoration, priced and described accordingly.',
    images: [
      'home/authentication.jpg',
      'products/speedy-25-bandouliere.jpg',
      'vault/small-leather-goods.jpg',
    ],
  },
] as const

export const returnSteps = [
  { title: 'Start it from your order', body: 'In My Vault, or from the link in your order email.' },
  { title: 'Send it back', body: 'Sealed, with the return reference we give you.' },
  {
    title: 'We check it at Vault 1',
    body: 'Opened on camera, against its passport and photographs.',
  },
  { title: 'You’re refunded', body: 'The way you paid, once it’s checked.' },
] as const

export const officialChannels = [
  {
    kind: 'Website',
    name: 'samwab.com',
    body: 'The only place a passport opens and the only checkout.',
    status: 'Address under confirmation',
  },
  {
    kind: 'Concierge',
    name: 'WhatsApp',
    body: 'Our number, shown on this page.',
    status: 'Message us',
    link: true,
  },
  {
    kind: 'Marketplaces',
    name: 'eBay · Whatnot',
    body: 'Our shop handles only.',
    status: 'Handles under confirmation',
  },
  {
    kind: 'Social',
    name: 'Instagram · TikTok',
    body: 'Drops, passports and the people behind them.',
    status: 'Handles under confirmation',
  },
  {
    kind: 'Registrations',
    name: 'Company and dealer registrations',
    body: 'Listed here so you can check them yourself.',
    status: 'To be confirmed',
  },
] as const
