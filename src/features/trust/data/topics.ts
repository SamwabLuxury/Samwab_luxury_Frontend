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
    image: imageAsset('home/birkin-gold-togo.jpg', 'A tan Birkin with gold hardware', 'stone'),
  },
  {
    id: 'grading',
    name: 'Grading scale',
    teaser: 'New to Fair, with photographs of each.',
    title: 'Grading scale, New to Fair.',
    intro:
      'One grade for every piece, decided by a person, with every mark photographed so you see it before you buy.',
    image: imageAsset('home/chanel-flap-black.jpg', 'A black caviar Chanel Classic Flap', 'mist'),
  },
  {
    id: 'returns',
    name: 'Returns',
    teaser: '24 hours to change your mind; 14 days if it isn’t as described.',
    title: 'Returns.',
    intro:
      'Two clocks, both plain: one if you change your mind, one if a piece isn’t what we said it was.',
    image: imageAsset('home/birkin-gold-togo.jpg', 'A tan Birkin with gold hardware', 'stone'),
  },
  {
    id: 'channels',
    name: 'Official channels',
    teaser: 'Our only website, our real accounts.',
    title: 'Official channels.',
    intro:
      'If it isn’t on this list, it isn’t us. Check here before you pay, share a passport, or message anyone claiming to be Samwab.',
    image: imageAsset('home/birkin-black-croc.jpg', 'A black crocodile Birkin', 'wine'),
  },
  {
    id: 'not-affiliated',
    name: 'Not affiliated',
    teaser: 'We aren’t connected to any house we sell.',
    title: 'Not affiliated with any house.',
    intro:
      'We sell pieces made by the great houses. We are not one of them, and they don’t endorse us.',
    image: imageAsset('home/birkin-red-togo.jpg', 'A red Birkin with gold hardware', 'mist'),
  },
]

export function findTrustTopic(id: string): TrustTopic | undefined {
  return trustTopics.find((topic) => topic.id === id)
}

export const checkSteps = [
  {
    title: 'Sealed and received',
    body: 'Under a numbered seal, opened on camera at Vault 1.',
    image: imageAsset('home/chanel-mini-lilac.jpg', 'Arrival', 'mist'),
  },
  {
    title: 'Looked over by our reviewer',
    body: 'Materials, making, markings and paperwork.',
    image: imageAsset('home/birkin-red-togo.jpg', 'Review', 'terracotta'),
  },
  {
    title: 'Checked by LegitApp',
    body: 'Independently, with a certificate on file.',
    image: imageAsset('home/birkin-black-croc.jpg', 'LegitApp', 'wine'),
  },
  {
    title: 'Graded in five steps, New to Fair',
    body: 'Every mark photographed, so you see it first.',
    image: imageAsset('home/chanel-flap-black.jpg', 'Grading', 'mist'),
  },
  {
    title: 'Passported and kept insured',
    body: 'Each step stamped on it as it happens.',
    image: imageAsset('home/birkin-red-togo.jpg', 'Passported', 'mist'),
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
    images: ['home/birkin-red-togo.jpg', 'home/birkin-coral-croc.jpg', 'home/chanel-flap-red.jpg'],
  },
  {
    name: 'Excellent',
    body: 'Faint wear visible only on close inspection.',
    images: [
      'home/chanel-flap-black.jpg',
      'home/birkin-gold-togo.jpg',
      'home/birkin-black-croc.jpg',
    ],
  },
  {
    name: 'Very good',
    body: 'Light wear on corners, handles or hardware; no repairs needed.',
    images: [
      'home/chanel-mini-lilac.jpg',
      'home/speedy-monogram-chain.jpg',
      'home/lady-dior-burgundy.jpg',
    ],
  },
  {
    name: 'Good',
    body: 'Visible wear, possible restoration, fully functional.',
    images: ['home/chanel-flap-red.jpg', 'home/chanel-flap-red.jpg', 'home/birkin-coral-croc.jpg'],
  },
  {
    name: 'Fair',
    body: 'Heavy wear or restoration, priced and described accordingly.',
    images: [
      'home/birkin-gold-togo.jpg',
      'home/speedy-monogram-chain.jpg',
      'home/chanel-mini-lilac.jpg',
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
