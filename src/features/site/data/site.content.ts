/** Copy for the utility pages. Placeholder content until a CMS exists. */
import { imageAsset } from '@/shared/ui'

export const vaultPage = {
  image: imageAsset('home/vault-shelf.jpg', 'Bags lined up on lit shelves in the vault', 'stone'),
  cards: [
    {
      title: 'Keep a piece with us',
      body: 'Bought here? It can stay in the vault, insured and passported, until you want it.',
      link: { label: 'In My Vault', to: '/my-vault' },
    },
    {
      title: 'Sell from the vault',
      body: 'Pieces already with us can be listed without moving.',
      link: { label: 'Sell with us', to: '/sell' },
    },
    {
      title: 'How custody works',
      body: 'Every hand-over is sealed, filmed or signed.',
      link: { label: 'See a custody record', to: '/verify/kelly-28-gold-togo' },
    },
    {
      title: 'Storage',
      body: 'Free for a while after you buy, then a monthly fee to be confirmed.',
      link: { label: 'Ask the concierge', to: '?concierge=open' },
    },
  ],
  note: 'Prices for vaulting, storing and selling through the vault: to be confirmed.',
}

export interface JournalArticle {
  slug: string
  eyebrow: string
  title: string
  intro: string
  byline: string
  image: ReturnType<typeof imageAsset>
  lead: string
  figure: { image: ReturnType<typeof imageAsset>; caption: string }
  /** More photographs, shown in a row after the text. */
  gallery?: readonly ReturnType<typeof imageAsset>[]
  sections: readonly { heading: string; body: string }[]
  featuredPieceId: string
}

export const journalArticles: readonly JournalArticle[] = [
  {
    slug: 'how-to-read-a-kellys-date-stamp',
    eyebrow: 'Journal · 4 min read',
    title: 'How to read a Kelly’s date stamp.',
    intro:
      'A small letter, in a particular place, tells you the year it was made, not where it has been.',
    byline: 'By Samwab · 20 Nov 2026',
    image: imageAsset(
      'home/kelly-black-croc-banner.png',
      'A black crocodile Kelly with gold hardware',
      'slate',
    ),
    lead: 'Most Kellys carry a blind stamp: a letter that marks the year it was made, pressed into the leather near the strap. On the Kelly in Drop 03, it’s a D.',
    figure: {
      image: imageAsset(
        'home/lv-trunk-bag.jpg',
        'A monogram Louis Vuitton trunk bag on a brass plinth',
        'wood',
      ),
      caption: 'A monogram trunk bag on a brass plinth.',
    },
    gallery: [
      imageAsset(
        'home/lv-galliera.jpg',
        'A monogram Louis Vuitton shoulder bag beside lavender',
        'wood',
      ),
      imageAsset('home/ferragamo-burgundy.jpg', 'A burgundy Ferragamo top-handle bag', 'wine'),
      imageAsset(
        'home/prada-cahier-watch.jpg',
        'A Prada bag and a rose-gold watch on a trench coat',
        'stone',
      ),
    ],
    sections: [
      {
        heading: 'What it tells you',
        body: 'The year it was made, not where it has been. That story is in its passport: who held it, every seal, and every check.',
      },
      {
        heading: 'What it doesn’t',
        body: 'A stamp on its own proves nothing. Stamps can be copied. It’s one of many things our reviewer looks at, alongside an independent check by LegitApp.',
      },
    ],
    featuredPieceId: 'kelly-28-gold-togo',
  },
]

export const policies = [
  {
    title: 'Terms of sale',
    body: 'What you agree to when you buy: delivery, returns and our refund promise.',
  },
  {
    title: 'Seller terms',
    body: 'What you agree to when you sell: fees (to be confirmed), payouts, holds and what happens if a piece doesn’t pass.',
  },
  {
    title: 'Privacy notice',
    body: 'What we keep about you, why, and how to download or delete it.',
  },
  { title: 'Cookie notice', body: 'The cookies we use and how to turn them off.' },
] as const

export const services = [
  'Shop and piece pages',
  'Checkout, United States',
  'Checkout, Nigeria',
  'Passports and Verify',
  'Payments',
  'Concierge on WhatsApp',
] as const
