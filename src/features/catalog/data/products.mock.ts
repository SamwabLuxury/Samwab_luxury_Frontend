/**
 * Placeholder inventory until the catalogue API exists.
 * Every piece is shown with one of the house photos in /public/images/home.
 */
import { imageAsset, type MediaTone } from '@/shared/ui'
import type { Product } from '../types'

type ProductSeed = Pick<
  Product,
  'id' | 'passportNumber' | 'name' | 'designer' | 'grade' | 'year' | 'price'
> &
  Partial<Omit<Product, 'image'>> & { tone: MediaTone }

let order = 0

/** The house photos, in the order pieces without a closer match take them. */
const housePhotos = [
  'birkin-red-togo',
  'birkin-navy-epsom',
  'birkin-coral-croc',
  'lady-dior-burgundy',
  'speedy-monogram-chain',
  'chanel-mini-lilac',
  'chanel-flap-black',
  'chanel-flap-red',
  'birkin-gold-togo',
  'birkin-black-croc',
] as const

/** Pieces whose house is in the photos get that house's photo. */
const closestPhoto: readonly [RegExp, (typeof housePhotos)[number]][] = [
  [/lady-dior/, 'lady-dior-burgundy'],
  [/speedy|neverfull|alma|garden-party/, 'speedy-monogram-chain'],
  [/classic-flap|coco-handle/, 'chanel-flap-black'],
  [/top-handle-flap|jodie/, 'chanel-mini-lilac'],
  [/birkin-30-noir/, 'birkin-black-croc'],
  [/kelly/, 'birkin-red-togo'],
]

function photoFor(id: string, index: number): string {
  const match = closestPhoto.find(([pattern]) => pattern.test(id))
  return `home/${match ? match[1] : housePhotos[index % housePhotos.length]}.jpg`
}

/** The category a placeholder piece belongs to, from its name (the API sends it with each piece). */
function categoryOf(name: string): string {
  if (/datejust|submariner|tank|santos|yacht-master|watch/i.test(name)) return 'watches'
  if (/wallet|card|pouch|pochette|key/i.test(name)) return 'small-leather-goods'
  if (/bracelet|ring|necklace|earring/i.test(name)) return 'jewellery'
  return 'bags'
}

function product({ tone, ...seed }: ProductSeed): Product {
  // Earlier entries are treated as newer, so the list reads newest-first by default.
  const index = order++
  const addedAt = new Date(Date.UTC(2026, 10, 27) - index * 86_400_000).toISOString()
  return {
    checkedBy: 'LegitApp',
    passportCode: null,
    keeper: 'samwab',
    custody: 'Vault 1',
    currency: 'USD',
    fairPrice: { low: Math.round(seed.price * 0.92), high: Math.round(seed.price * 1.08) },
    provenance: 'In Vault 1',
    inclusions: '',
    category: categoryOf(seed.name),
    status: 'available',
    addedAt,
    image: imageAsset(photoFor(seed.id, index), seed.name, tone),
    ...seed,
  }
}

export const products: readonly Product[] = [
  // Drop 03 · Everyday Classics
  product({
    id: 'kelly-28-gold-togo',
    passportNumber: '0042 17',
    name: 'Kelly 28, Gold Togo',
    designer: 'Hermès',
    grade: 'Excellent',
    year: 2019,
    price: 14_200,
    fairPrice: { low: 13_100, high: 15_400 },
    inclusions: 'Palladium hardware',
    provenance: 'Drop 03',
    tone: 'terracotta',
  }),
  product({
    id: 'constance-24-etoupe',
    passportNumber: '0044 05',
    name: 'Constance 24, Etoupe',
    designer: 'Hermès',
    grade: 'Excellent',
    year: 2018,
    price: 10_995,
    inclusions: 'Gold hardware',
    provenance: 'Drop 03',
    tone: 'stone',
  }),
  product({
    id: 'datejust-36-jubilee',
    passportNumber: '0031 08',
    name: 'Datejust 36, Jubilee',
    designer: 'Rolex',
    grade: 'Very good',
    year: 2016,
    price: 8_900,
    fairPrice: { low: 8_400, high: 9_600 },
    inclusions: 'box and papers',
    keeper: 'partner',
    custody: 'Partner',
    provenance: 'Drop 03',
    tone: 'wine',
  }),
  product({
    id: 'speedy-25-bandouliere',
    passportNumber: '0040 07',
    name: 'Speedy 25 Bandoulière',
    designer: 'Louis Vuitton',
    grade: 'Very good',
    year: 2016,
    price: 1_450,
    provenance: 'Drop 03',
    tone: 'mist',
  }),
  product({
    id: 'picotin-lock-18',
    passportNumber: '0052 64',
    name: 'Picotin Lock 18',
    designer: 'Hermès',
    grade: 'New',
    year: 2020,
    price: 4_850,
    provenance: 'Drop 03',
    tone: 'mist',
  }),
  product({
    id: 'submariner-date-2015',
    passportNumber: '0037 19',
    name: 'Submariner Date',
    designer: 'Rolex',
    grade: 'Excellent',
    year: 2015,
    price: 12_800,
    inclusions: 'box and papers',
    provenance: 'Drop 03',
    tone: 'wood',
  }),
  product({
    id: 'garden-party-36-toile',
    passportNumber: '0045 12',
    name: 'Garden Party 36, Toile H',
    designer: 'Hermès',
    grade: 'Excellent',
    year: 2017,
    price: 3_200,
    status: 'sold',
    provenance: 'Drop 03',
    tone: 'terracotta',
  }),
  product({
    id: 'tank-must-small',
    passportNumber: '0046 30',
    name: 'Tank Must, Small',
    designer: 'Cartier',
    grade: 'New',
    year: 2022,
    price: 2_750,
    status: 'sold',
    provenance: 'Drop 03',
    tone: 'mist',
  }),

  // The rest of the vault
  product({
    id: 'birkin-30-noir-togo',
    passportNumber: '0051 02',
    name: 'Birkin 30, Noir Togo',
    designer: 'Hermès',
    grade: 'New',
    year: 2017,
    price: 21_500,
    provenance: 'Drop 03',
    tone: 'mist',
  }),
  product({
    id: 'classic-flap-medium',
    passportNumber: '0048 33',
    name: 'Classic Flap Medium',
    designer: 'Chanel',
    grade: 'Excellent',
    year: 2014,
    price: 8_400,
    provenance: 'Drop 03',
    tone: 'mist',
  }),
  product({
    id: 'santos-medium-steel',
    passportNumber: '0039 90',
    name: 'Santos Medium, steel',
    designer: 'Cartier',
    grade: 'New',
    year: 2019,
    price: 6_900,
    provenance: 'Drop 03',
    tone: 'mist',
  }),
  product({
    id: 'lady-dior-medium',
    passportNumber: '0041 11',
    name: 'Lady Dior Medium',
    designer: 'Dior',
    grade: 'Excellent',
    year: 2018,
    price: 4_200,
    provenance: 'Drop 03',
    tone: 'slate',
  }),
  product({
    id: 'cahier-black-silver',
    passportNumber: '0053 14',
    name: 'Cahier, black and silver',
    designer: 'Prada',
    grade: 'New',
    year: 2017,
    price: 2_900,
    tone: 'slate',
  }),
  product({
    id: 'submariner-date-black',
    passportNumber: '0049 07',
    name: 'Submariner Date, black',
    designer: 'Rolex',
    grade: 'New',
    year: 2020,
    price: 13_900,
    inclusions: 'box and papers',
    tone: 'wood',
  }),
  product({
    id: 'jackie-1961-small-2019',
    passportNumber: '0050 21',
    name: 'Jackie 1961 Small',
    designer: 'Gucci',
    grade: 'Excellent',
    year: 2019,
    price: 2_350,
    tone: 'mist',
  }),
  product({
    id: 'top-handle-flap-caviar',
    passportNumber: '0043 02',
    name: 'Top Handle Flap, black caviar',
    designer: 'Chanel',
    grade: 'New',
    year: 2021,
    price: 6_400,
    tone: 'mustard',
  }),
  product({
    id: 'jodie-teen-fondant',
    passportNumber: '0054 18',
    name: 'Jodie Teen, Fondant',
    designer: 'Bottega Veneta',
    grade: 'Excellent',
    year: 2020,
    price: 2_650,
    tone: 'terracotta',
  }),
  product({
    id: 'datejust-31-oyster',
    passportNumber: '0047 26',
    name: 'Datejust 31, Oyster',
    designer: 'Rolex',
    grade: 'Excellent',
    year: 2017,
    price: 7_200,
    keeper: 'partner',
    custody: 'Partner',
    tone: 'wood',
  }),
  product({
    id: 'evelyne-29-gold',
    passportNumber: '0055 09',
    name: 'Evelyne 29, Gold',
    designer: 'Hermès',
    grade: 'Very good',
    year: 2018,
    price: 3_300,
    tone: 'terracotta',
  }),
  product({
    id: 'neverfull-mm-monogram',
    passportNumber: '0056 41',
    name: 'Neverfull MM, Monogram',
    designer: 'Louis Vuitton',
    grade: 'Very good',
    year: 2015,
    price: 980,
    keeper: 'partner',
    custody: 'Partner',
    tone: 'mist',
  }),
  product({
    id: 'alma-bb-epi',
    passportNumber: '0057 03',
    name: 'Alma BB, Epi noir',
    designer: 'Louis Vuitton',
    grade: 'Excellent',
    year: 2019,
    price: 890,
    tone: 'mist',
  }),
  product({
    id: 'jackie-1961-small-2021',
    passportNumber: '0049 28',
    name: 'Jackie 1961 Small',
    designer: 'Gucci',
    grade: 'New',
    year: 2021,
    price: 2_650,
    provenance: 'Drop 02',
    tone: 'mist',
  }),

  product({
    id: 'arco-tote-cognac',
    passportNumber: '0047 12',
    name: 'Arco Tote, Cognac',
    designer: 'Bottega Veneta',
    grade: 'Excellent',
    year: 2021,
    price: 4_950,
    inclusions: 'Crocodile, intrecciato handles',
    tone: 'terracotta',
  }),

  product({
    id: 'gold-link-bracelet',
    passportNumber: '0041 31',
    name: 'Gold link bracelet',
    designer: 'Vintage',
    grade: 'Excellent',
    year: 2018,
    price: 640,
    inclusions: '18k gold, 19 cm',
    keeper: 'partner',
    custody: 'With its buyer',
    status: 'sold',
    tone: 'mustard',
  }),

  // Drop 04 · revealed to the list during early access
  product({
    id: 'yacht-master-40-everose',
    passportNumber: '0061 01',
    name: 'Yacht-Master 40, Everose',
    designer: 'Rolex',
    grade: 'Excellent',
    year: 2019,
    price: 13_900,
    provenance: 'Drop 04',
    tone: 'wood',
  }),
  product({
    id: 'jodie-mini-bordeaux',
    passportNumber: '0061 02',
    name: 'Jodie Mini, Bordeaux',
    designer: 'Bottega Veneta',
    grade: 'New',
    year: 2022,
    price: 3_100,
    provenance: 'Drop 04',
    tone: 'mist',
  }),
  product({
    id: 'herbag-31-vert',
    passportNumber: '0061 03',
    name: 'Herbag 31, Vert',
    designer: 'Hermès',
    grade: 'Excellent',
    year: 2020,
    price: 5_600,
    provenance: 'Drop 04',
    tone: 'mist',
  }),
  product({
    id: 'coco-handle-caviar',
    passportNumber: '0061 04',
    name: 'Coco Handle, black caviar',
    designer: 'Chanel',
    grade: 'New',
    year: 2023,
    price: 8_400,
    provenance: 'Drop 04',
    tone: 'mustard',
  }),
]

const byId = new Map<string, Product>(products.map((item) => [item.id, item]))

/** Looks up a product the app knows exists. Throws on unknown ids so data mistakes surface early. */
export function getProduct(id: string): Product {
  const found = byId.get(id)
  if (!found) throw new Error(`Unknown product: ${id}`)
  return found
}

export function findProduct(id: string): Product | undefined {
  return byId.get(id)
}

/** Pieces the bag page offers under "Recently viewed · still in the vault". */
export const recentlyViewedIds: readonly string[] = [
  'speedy-25-bandouliere',
  'picotin-lock-18',
  'submariner-date-2015',
  'jackie-1961-small-2021',
]
