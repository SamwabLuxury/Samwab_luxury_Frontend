/**
 * Placeholder piece content until the catalogue API exists.
 * Kelly 28 and the Arco Tote carry the content from the design; other pieces get details
 * derived from their catalogue data so every piece page renders fully.
 */
import type { Product } from '@/features/catalog'
import { findDropOf } from '@/features/drops'
import type { ComparableSale, GalleryShot, PieceDetails, PricingBreakdown } from '../types'

const gallery = (product: Product, captions: readonly string[]): GalleryShot[] => {
  const framings = [
    '',
    'object-top',
    'object-[50%_35%]',
    'object-[30%_75%]',
    'object-[70%_70%]',
    'object-bottom',
  ]
  return captions.map((caption, index) => ({
    id: `${product.id}-shot-${index + 1}`,
    caption,
    asset: { ...product.image, alt: `${product.name}: ${caption.toLowerCase()}` },
    focus: framings[index % framings.length] ?? '',
  }))
}

/** Average of the comparables, adjusted line by line to land exactly on the asking price. */
function derivePricing(product: Product): PricingBreakdown {
  const { low, high } = product.fairPrice
  const mid = Math.round((low + high) / 2)
  const comparables: ComparableSale[] = [
    { id: 'c1', price: low, date: 'Oct 2026', note: 'Very good' },
    { id: 'c2', price: mid, date: 'Sep 2026', note: product.grade ?? '' },
    { id: 'c3', price: high, date: 'Aug 2026', note: 'Excellent, full set' },
  ]
  const average = Math.round(
    comparables.reduce((sum, sale) => sum + sale.price, 0) / comparables.length,
  )
  return {
    headline: 'We start from what pieces like this sold for, then adjust for this one.',
    comparables,
    adjustments: [
      {
        id: 'condition',
        label: 'Condition and completeness',
        note: `${product.grade}${product.inclusions ? `, ${product.inclusions}` : ''}`,
        amount: product.price - average,
      },
    ],
    note: 'Fixed for the whole drop. No discounts, no auctions, no countdown pricing.',
  }
}

function deriveDetails(product: Product): PieceDetails {
  return {
    subtitle: [product.inclusions, product.year].filter(Boolean).join(' · '),
    description: `${product.designer} ${product.name}, graded ${(product.grade ?? '').toLowerCase()} and passported before it was listed. Every mark is photographed and on the map below.`,
    gallery: gallery(product, ['Front', 'Back', 'Detail', 'Hardware', 'Interior', 'Base']),
    marksPhoto: product.image,
    marks: [
      {
        id: 'm1',
        label: 'Light wear',
        note: 'Faint rub along one edge, only visible up close.',
        x: 30,
        y: 72,
      },
      {
        id: 'm2',
        label: 'Hardware marks',
        note: 'Hairline scratches on the metalwork from normal use.',
        x: 62,
        y: 40,
      },
    ],
    pricing: derivePricing(product),
    specs: [
      { label: 'Designer', value: product.designer },
      { label: 'Model', value: product.name },
      { label: 'Year', value: String(product.year) },
      { label: 'Grade', value: product.grade ?? '' },
      { label: 'Checked by', value: product.checkedBy },
      { label: 'Custody', value: product.custody },
      { label: 'Passport', value: `Nº ${product.passportNumber}` },
    ],
  }
}

const authored: Record<string, (product: Product) => PieceDetails> = {
  'kelly-28-gold-togo': (product) => ({
    lot: { number: 1, of: 8 },
    subtitle: 'Gold Togo, palladium hardware · stamp X, 2019',
    description:
      'Bought in Paris in 2019 and carried mostly to dinner. Seven marks, each one photographed and on the map below; the handle was re-stitched by a specialist in 2024.',
    gallery: gallery(product, ['Front', 'Back', 'Clochette', 'Hardware', 'Interior', 'Base']),
    marksPhoto: product.image,
    marks: [
      {
        id: 'corner-rub',
        label: 'Corner rub',
        note: 'Front base corner, 4 mm. Colour intact, no exposed fibres.',
        x: 24,
        y: 86,
      },
      {
        id: 'clasp',
        label: 'Clasp scratch',
        note: 'Hairline scratch on the turn-lock, visible in raking light.',
        x: 50,
        y: 33,
      },
      {
        id: 'handle',
        label: 'Handle darkening',
        note: 'Even darkening where the handle is held.',
        x: 50,
        y: 8,
      },
      {
        id: 'stitching',
        label: 'Re-stitched handle',
        note: 'Specialist re-stitch, 2024. Thread matched to the original.',
        x: 44,
        y: 14,
      },
      {
        id: 'base',
        label: 'Base scuff',
        note: 'Light scuff on one base stud. Studs untouched otherwise.',
        x: 36,
        y: 95,
      },
      {
        id: 'interior',
        label: 'Interior pen mark',
        note: 'Small pen mark inside the zip pocket.',
        x: 66,
        y: 54,
      },
      {
        id: 'edge',
        label: 'Edge paint wear',
        note: 'Edge paint lightly worn along the flap.',
        x: 70,
        y: 28,
      },
    ],
    pricing: {
      headline: 'We start from what the bag fetched recently, and the market price for the year.',
      comparables: [
        { id: 'c1', price: 13_900, date: 'Oct 2026', note: 'Very good, no box' },
        { id: 'c2', price: 14_600, date: 'Sep 2026', note: 'Excellent, full set' },
        { id: 'c3', price: 14_700, date: 'Aug 2026', note: 'Excellent, 2020' },
      ],
      adjustments: [
        { id: 'marks', label: 'Condition', note: 'Seven minor marks, all mapped', amount: -400 },
        { id: 'restitch', label: 'Restoration', note: 'Handle re-stitched, 2024', amount: -300 },
        {
          id: 'set',
          label: 'Completeness',
          note: 'Box, dust bag and original receipt',
          amount: 500,
        },
      ],
      note: 'Fixed for the whole drop. No discounts, no auctions, no countdown pricing.',
    },
    specs: [
      { label: 'Designer', value: 'Hermès' },
      { label: 'Model', value: 'Kelly 28, Sellier' },
      { label: 'Leather', value: 'Togo' },
      { label: 'Colour', value: 'Gold' },
      { label: 'Hardware', value: 'Palladium' },
      { label: 'Year', value: '2019 · stamp X' },
      { label: 'Size', value: '28 × 22 × 10 cm' },
      { label: 'Grade', value: 'Excellent · 7 marks' },
      { label: 'Checked by', value: 'LegitApp · E-48213' },
      { label: 'Comes with', value: 'Box, dust bag, receipt' },
      { label: 'Custody', value: 'Vault 1, Illinois' },
      { label: 'Passport', value: 'Nº 0042 17' },
    ],
    size: {
      label: '28',
      measurements: [
        { label: 'Length', cm: 28 },
        { label: 'Height', cm: 22 },
        { label: 'Depth', cm: 10 },
        { label: 'Handle drop', cm: 8 },
        { label: 'Strap drop', cm: 40 },
      ],
    },
  }),
  'arco-tote-cognac': (product) => ({
    ...deriveDetails(product),
    subtitle: 'Cognac crocodile, intrecciato handles · 2021',
    notice:
      'Exotic leather. Ships within the United States only; trade rules on crocodile stop it crossing borders.',
  }),
}

/** Everything the piece page shows about a piece beyond its catalogue card. */
export function getPieceDetails(product: Product): PieceDetails {
  const details = { ...(authored[product.id] ?? deriveDetails)(product), ...sampleDrop(product) }
  // Placeholder mode (F34): the seller's Lady Dior takes offers, from half its price.
  return product.id === 'lady-dior-medium'
    ? { ...details, offers: { minimum: Math.ceil(product.price / 2), reserved: false } }
    : details
}

/** F36: a sample drop's lots point to the lots either side, round the drop, as the API does. */
function sampleDrop(product: Product): Pick<PieceDetails, 'drop'> {
  const drop = findDropOf(product.id)
  if (!drop || drop.pieces.length < 2) return {}
  const at = drop.pieces.findIndex((piece) => piece.id === product.id)
  const count = drop.pieces.length
  return {
    drop: {
      number: drop.number,
      name: drop.title,
      previous: drop.pieces[(at - 1 + count) % count]!.id,
      next: drop.pieces[(at + 1) % count]!.id,
    },
  }
}
