/**
 * Real stock, from the "Samwab Luxury stock and pricing" sheet (Stock tab).
 *
 * Only what shoppers may see is copied here: everything in this file reaches the browser, so cost
 * price, lowest accepted price, profit, owner and serial numbers must never be added.
 * A blank in the sheet is left out rather than guessed, except condition (see `grade`) and
 * `typicalSize`, which comes from published listings of the same model and is labelled that way.
 *
 * Not listed yet: SW-0008 and SW-0015 (brand to confirm) and SW-0014 (no row on the Stock tab).
 */
import { imageAsset, type MediaTone } from '@/shared/ui'
import type { Grade, Product } from '../types'

export interface StockItem {
  /** Item code in the sheet, e.g. "SW-0002". */
  code: string
  /** Page address and photo name (public/images/products/<id>.webp). */
  id: string
  designer: string
  name: string
  category: 'Bag' | 'Small leather goods'
  colour: string
  material?: string
  hardware: string
  /** Measured, from the sheet. */
  size?: string
  /** Usual size of this model, when the piece itself hasn't been measured. */
  typicalSize?: string
  era?: string
  /** The sheet's condition; blanks there are listed as Very good, as the owner asked (29 Nov 2026). */
  grade: Grade | null
  comesWith?: string
  price: number
  description: string
  notice?: string
  tone: MediaTone
}

const EXOTIC_NOTICE =
  'Exotic skin. International trade rules may restrict sending it across borders; ask us before you buy.'

export const stock: readonly StockItem[] = [
  // Drop 03: every piece the sheet marks "Ready to upload".
  {
    code: 'SW-0002',
    id: 'alma-bb-red-vernis',
    designer: 'Louis Vuitton',
    name: 'Alma BB, red Vernis',
    category: 'Bag',
    colour: 'Red, monogram print',
    material: 'Vernis patent leather, monogram canvas handles',
    hardware: 'Gold',
    size: '23 × 17 × 11 cm',
    grade: 'Excellent',
    comesWith: 'Box, luggage tag, authentication card',
    price: 1_500,
    description: 'The Alma BB in glossy red Vernis, with monogram canvas handles.',
    tone: 'wine',
  },
  {
    code: 'SW-0006',
    id: 'saddle-bag-oblique',
    designer: 'Christian Dior',
    name: 'Saddle bag, Oblique',
    category: 'Bag',
    colour: 'Navy',
    material: 'Oblique jacquard canvas, leather strap',
    hardware: 'Gold',
    size: '25.5 × 20 × 6.5 cm',
    grade: 'Excellent',
    comesWith: 'Tags attached, extra wide medallion strap, authentication card',
    price: 3_200,
    description:
      'The Saddle in navy Oblique jacquard, with its tags attached and a second, wide medallion strap.',
    tone: 'wine',
  },
  {
    code: 'SW-0025',
    id: 'shopping-tote-quilted-black',
    designer: 'Chanel',
    name: 'Quilted shopping tote, black',
    category: 'Bag',
    colour: 'Black',
    material: 'Aged calfskin',
    hardware: 'Silver',
    grade: 'Excellent',
    comesWith: 'Dust bag, authentication card',
    price: 3_500,
    description:
      'A quilted tote in black aged calfskin, with top handles and leather-threaded silver-tone chains.',
    tone: 'wood',
  },
  {
    code: 'SW-0003',
    id: 'wallet-on-chain-light-blue',
    designer: 'Chanel',
    name: 'Classic Flap Wallet on Chain, light blue',
    category: 'Bag',
    colour: 'Light blue',
    material: 'Quilted lambskin',
    hardware: 'Gold',
    grade: 'Excellent',
    comesWith: 'Box',
    price: 1_600,
    description: 'Light blue quilted lambskin under a classic flap, on a chain strap.',
    tone: 'mist',
  },
  {
    code: 'SW-0026',
    id: 'josephine-pm-mini-lin',
    designer: 'Louis Vuitton',
    name: 'Josephine PM, Mini Lin',
    category: 'Bag',
    colour: 'Red, ivory / cream',
    material: 'Mini Lin canvas, leather trim',
    hardware: 'Gold',
    size: '27 × 18 × 13 cm',
    grade: 'Excellent',
    price: 800,
    description: 'The Josephine PM in red and cream Mini Lin canvas, with dark leather trim.',
    tone: 'terracotta',
  },
  {
    code: 'SW-0007',
    id: 'cabas-piano-monogram',
    designer: 'Louis Vuitton',
    name: 'Cabas Piano, monogram',
    category: 'Bag',
    colour: 'Monogram print, tan',
    material: 'Monogram canvas, vachetta leather',
    hardware: 'Gold',
    size: 'About 28 × 24 cm',
    grade: 'Very good',
    price: 650,
    description:
      'A shoulder tote in monogram canvas with vachetta leather straps, a leather that darkens naturally with wear.',
    tone: 'wine',
  },
  {
    code: 'SW-0004',
    id: 'viennois-wallet-monogram',
    designer: 'Louis Vuitton',
    name: 'Porte-Monnaie Billets Viennois wallet',
    category: 'Small leather goods',
    colour: 'Monogram print',
    material: 'Monogram canvas',
    hardware: 'Gold',
    typicalSize: 'About 13 × 9 × 2 cm',
    grade: 'Very good',
    price: 410,
    description: 'A compact wallet in monogram canvas, closed with a gold-tone snap.',
    tone: 'wine',
  },
  {
    code: 'SW-0005',
    id: 'sarah-wallet-damier-azur',
    designer: 'Louis Vuitton',
    name: 'Sarah wallet, Damier Azur',
    category: 'Small leather goods',
    colour: 'White, light blue',
    material: 'Damier Azur canvas',
    hardware: 'Gold',
    size: '19 × 10 × 2 cm',
    grade: 'Good',
    price: 162,
    description: 'A long wallet in white and blue Damier Azur canvas.',
    tone: 'wine',
  },

  // Drop 04
  {
    code: 'SW-0011',
    id: 'vanity-top-handle-black',
    designer: 'Chanel',
    name: 'Mini top-handle vanity, black',
    category: 'Bag',
    colour: 'Black',
    material: 'Lambskin',
    hardware: 'Gold',
    size: '13 × 15 × 15 cm',
    grade: 'Excellent',
    price: 3_500,
    description: 'A mini vanity in black quilted lambskin, with a chain-woven top handle.',
    tone: 'mist',
  },
  {
    code: 'SW-0024',
    id: 'reissue-255-mini-grey',
    designer: 'Chanel',
    name: '2.55 Reissue mini (224), grey',
    category: 'Bag',
    colour: 'Grey',
    material: 'Aged calfskin',
    hardware: 'Gold',
    size: '20 × 15.5 × 6 cm',
    grade: 'Very good',
    price: 3_500,
    description: 'The mini 2.55 Reissue in grey aged calfskin, with its turn lock and chain.',
    tone: 'stone',
  },
  {
    code: 'SW-0017',
    id: 'lady-lock-python',
    designer: 'Gucci',
    name: 'Lady Lock, bamboo handle',
    category: 'Bag',
    colour: 'Pink, burgundy',
    material: 'Python',
    hardware: 'Silver',
    era: 'About Fall/Winter 2013',
    grade: 'Very good',
    price: 3_300,
    description: 'The Lady Lock in pink and burgundy python, carried by a dark bamboo handle.',
    notice: EXOTIC_NOTICE,
    tone: 'wine',
  },
  {
    code: 'SW-0018',
    id: 'twist-epi-pink',
    designer: 'Louis Vuitton',
    name: 'Twist, pink Epi',
    category: 'Bag',
    colour: 'Pink',
    material: 'Epi leather',
    hardware: 'Silver',
    grade: 'Very good',
    price: 2_000,
    description: 'The Twist in pink Epi leather, on a silver-tone chain.',
    tone: 'mist',
  },

  // The vault
  {
    code: 'SW-0009',
    id: 'shoulder-bag-black-epi',
    designer: 'Louis Vuitton',
    name: 'Shoulder bag, black',
    category: 'Bag',
    colour: 'Black',
    hardware: 'Gold',
    grade: 'Excellent',
    price: 700,
    description: 'A black shoulder bag with a gold-tone lock and an adjustable strap.',
    tone: 'wine',
  },
  {
    code: 'SW-0010',
    id: 'interlocking-g-small-blue',
    designer: 'Gucci',
    name: 'Interlocking G small chain bag, blue',
    category: 'Bag',
    colour: 'Blue',
    material: 'Pebbled leather',
    hardware: 'Silver',
    typicalSize: 'About 20 × 16 × 8 cm',
    grade: 'Very good',
    price: 1_000,
    description:
      'Blue pebbled leather with the Interlocking G on its flap, on a chain and leather strap.',
    tone: 'mist',
  },
  {
    code: 'SW-0012',
    id: 'haymarket-check-clutch',
    designer: 'Burberry',
    name: 'Haymarket check clutch',
    category: 'Bag',
    colour: 'Beige, brown',
    material: 'Coated check canvas, leather trim',
    hardware: 'Gold',
    era: 'Vintage',
    grade: 'Very good',
    price: 400,
    description: 'A vintage clutch in Haymarket check, trimmed in brown leather.',
    tone: 'mist',
  },
  {
    code: 'SW-0013',
    id: 'brooklyn-mm-damier-ebene',
    designer: 'Louis Vuitton',
    name: 'Brooklyn MM, Damier Ebene',
    category: 'Bag',
    colour: 'Brown',
    material: 'Damier Ebene canvas',
    hardware: 'Silver',
    size: '30 × 25 × 8 cm',
    grade: 'Excellent',
    comesWith: 'Authentication tag',
    price: 1_050,
    description: 'A messenger bag in Damier Ebene canvas with a wide strap.',
    tone: 'mist',
  },
  {
    code: 'SW-0016',
    id: 'garden-dionysus-mini',
    designer: 'Gucci',
    name: 'Garden Dionysus mini chain bag',
    category: 'Bag',
    colour: 'Black',
    material: 'Grained leather',
    hardware: 'Gold',
    grade: 'Very good',
    price: 1_000,
    description: 'A mini Dionysus in black grained leather, marked Gucci Garden above a bat.',
    tone: 'mist',
  },
  {
    code: 'SW-0019',
    id: 'cabata-nano-teal',
    designer: 'Christian Louboutin',
    name: 'Cabata Nano tote, teal',
    category: 'Bag',
    colour: 'Teal',
    material: 'Leather',
    hardware: 'Silver',
    grade: 'Very good',
    price: 900,
    description: 'A nano Cabata in teal leather with perforated house motifs and studded handles.',
    tone: 'mist',
  },
  {
    code: 'SW-0020',
    id: 'devotion-small-sequins',
    designer: 'Dolce & Gabbana',
    name: 'Devotion small, gold sequins',
    category: 'Bag',
    colour: 'Gold',
    material: 'Sequins',
    hardware: 'Gold',
    size: '19 × 13 × 4.5 cm',
    grade: 'Very good',
    price: 1_500,
    description: 'The small Devotion in gold sequins, with its heart on the flap.',
    tone: 'mist',
  },
  {
    code: 'SW-0021',
    id: 'devotion-small-metallic',
    designer: 'Dolce & Gabbana',
    name: 'Devotion small, gold nappa',
    category: 'Bag',
    colour: 'Gold',
    material: 'Metallic nappa leather',
    hardware: 'Gold',
    size: '19 × 13 × 4.5 cm',
    grade: 'Very good',
    price: 1_500,
    description: 'The small Devotion in metallic gold nappa, with its heart on the flap.',
    tone: 'mist',
  },
  {
    code: 'SW-0022',
    id: 'lucia-maiolica',
    designer: 'Dolce & Gabbana',
    name: 'Lucia, Maiolica print',
    category: 'Bag',
    colour: 'Blue, ivory / cream',
    material: 'Printed leather',
    hardware: 'Silver',
    size: '25 × 18 × 8 cm',
    grade: 'Very good',
    price: 800,
    description: 'The Lucia in printed leather with a blue and cream Maiolica pattern.',
    tone: 'mist',
  },
  {
    code: 'SW-0023',
    id: 'interlocking-g-medium-bronze',
    designer: 'Gucci',
    name: 'Interlocking G medium chain bag, bronze',
    category: 'Bag',
    colour: 'Bronze',
    material: 'Snakeskin',
    hardware: 'Silver',
    grade: 'Very good',
    price: 1_200,
    description: 'Bronze snakeskin with the Interlocking G on its flap, on a silver-tone chain.',
    notice: EXOTIC_NOTICE,
    tone: 'mist',
  },
]

/** A stock row as the app's `Product`. */
function toProduct(item: StockItem, index: number): Product {
  return {
    id: item.id,
    passportNumber: item.code,
    passported: false,
    name: item.name,
    designer: item.designer,
    grade: item.grade,
    checkedBy: 'LegitApp',
    // Authenticated by LegitApp before listing; buyers' couriers collect in Illinois.
    keeper: 'samwab',
    custody: 'Illinois, USA',
    worldwide: true,
    year: null,
    price: item.price,
    currency: 'USD',
    fairPrice: null,
    provenance: 'Available worldwide',
    inclusions: item.comesWith ?? '',
    status: 'available',
    // The sheet has no listing dates yet; the order above stands in for newest first.
    addedAt: new Date(Date.UTC(2026, 10, 27) - index * 86_400_000).toISOString(),
    image: imageAsset(`products/${item.id}.webp`, `${item.designer} ${item.name}`, item.tone),
  }
}

/** Everything on sale. */
export const products: readonly Product[] = stock.map(toProduct)

const byId = new Map(stock.map((item) => [item.id, item]))

/** The sheet's details for a piece; undefined for the demo pieces. */
export function findStockItem(id: string): StockItem | undefined {
  return byId.get(id)
}
