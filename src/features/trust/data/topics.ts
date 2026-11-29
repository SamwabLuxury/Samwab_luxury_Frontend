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
    teaser: 'By LegitApp, before it’s listed.',
    title: 'How we check every piece.',
    intro:
      'Every piece is authenticated by LegitApp before it’s offered. If it’s listed, it has passed.',
    image: imageAsset('home/authentication.webp', 'Structured bags on a shelf', 'stone'),
  },
  {
    id: 'grading',
    name: 'Grading scale',
    teaser: 'New to Fair, with photographs of each.',
    title: 'Grading scale, New to Fair.',
    intro: 'One grade for every piece, decided by a person before it’s listed.',
    image: imageAsset('home/send-a-piece.webp', 'Leather bags laid flat', 'mist'),
  },
  {
    id: 'returns',
    name: 'Returns',
    teaser: '24 hours to change your mind, or to tell us it isn’t as described.',
    title: 'Returns.',
    intro:
      'One plain clock: 24 hours from delivery, whether you change your mind or a piece isn’t what we said it was.',
    image: imageAsset('home/authentication.webp', 'Bags on a shelf', 'stone'),
  },
  {
    id: 'channels',
    name: 'Official channels',
    teaser: 'Our only website, our real accounts.',
    title: 'Official channels.',
    intro:
      'If it isn’t on this list, it isn’t us. Check here before you pay, share a passport, or message anyone claiming to be Samwab.',
    image: imageAsset('home/check-a-passport.webp', 'A watch on a dark plinth', 'wine'),
  },
  {
    id: 'not-affiliated',
    name: 'Not affiliated',
    teaser: 'We aren’t connected to any house we sell.',
    title: 'Not affiliated with any house.',
    intro:
      'We sell pieces made by the great houses. We are not one of them, and they don’t endorse us.',
    image: imageAsset('vault/bags.webp', 'Black and tan croc totes', 'mist'),
  },
]

export function findTrustTopic(id: string): TrustTopic | undefined {
  return trustTopics.find((topic) => topic.id === id)
}

export const checkSteps = [
  {
    title: 'Looked over by our team',
    body: 'Materials, making, markings and paperwork.',
    image: imageAsset('hero/everyday-classics.webp', 'Review', 'terracotta'),
  },
  {
    title: 'Authenticated, or not listed',
    body: 'Only pieces LegitApp has authenticated go on sale.',
    image: imageAsset('home/check-a-passport.webp', 'Authentication', 'wine'),
  },
  {
    title: 'Graded in five steps, New to Fair',
    body: 'The grade is on its listing, so you see it first.',
    image: imageAsset('home/send-a-piece.webp', 'Grading', 'mist'),
  },
  {
    title: 'Collected by your courier',
    body: 'In Illinois, USA. We message you the pickup address.',
    image: imageAsset('vault/small-leather-goods.webp', 'Collection', 'mist'),
  },
  {
    title: 'Returned within 24 hours, if you need to',
    body: 'From delivery, to the same Illinois address.',
    image: imageAsset('vault/bags.webp', 'Returns', 'mist'),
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
    images: ['vault/bags.webp', 'products/santos-medium-steel.webp', 'hero/recap.webp'],
  },
  {
    name: 'Excellent',
    body: 'Faint wear visible only on close inspection.',
    images: ['home/send-a-piece.webp', 'home/authentication.webp', 'home/check-a-passport.webp'],
  },
  {
    name: 'Very good',
    body: 'Light wear on corners, handles or hardware; no repairs needed.',
    images: [
      'vault/small-leather-goods.webp',
      'products/speedy-25-bandouliere.webp',
      'products/lady-dior-medium.webp',
    ],
  },
  {
    name: 'Good',
    body: 'Visible wear, possible restoration, fully functional.',
    images: ['products/jodie-mini-bordeaux.webp', 'hero/recap.webp', 'vault/watches.webp'],
  },
  {
    name: 'Fair',
    body: 'Heavy wear or restoration, priced and described accordingly.',
    images: [
      'home/authentication.webp',
      'products/speedy-25-bandouliere.webp',
      'vault/small-leather-goods.webp',
    ],
  },
] as const

export const returnSteps = [
  {
    title: 'Start it from your order',
    body: 'Message the concierge with your order number, within 24 hours of delivery.',
  },
  {
    title: 'Send it back',
    body: 'By courier to our Illinois address, with the return reference we give you.',
  },
  {
    title: 'We check it in Illinois',
    body: 'Against its listing and photographs.',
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
