/** Choices and reference data for sending a piece in. Placeholder until the catalogue API exists. */
import { imageAsset } from '@/shared/ui'

export const SELL_STEPS = [
  { id: 'piece', numeral: 'I', title: 'The piece' },
  { id: 'photographs', numeral: 'II', title: 'Photographs' },
  { id: 'condition', numeral: 'III', title: 'Condition and history' },
  { id: 'price', numeral: 'IV', title: 'Price' },
  { id: 'declare', numeral: 'V', title: 'Declare and list' },
] as const

export type SellStepId = (typeof SELL_STEPS)[number]['id']

export const modelsByHouse: Record<string, readonly string[]> = {
  Chanel: ['Classic Double Flap', 'Boy Bag', '19 Bag', 'Top Handle Flap'],
  Hermès: ['Kelly', 'Birkin', 'Constance', 'Picotin Lock', 'Evelyne'],
  'Louis Vuitton': ['Speedy', 'Neverfull', 'Alma'],
  Dior: ['Lady Dior', 'Saddle'],
  Rolex: ['Datejust', 'Submariner'],
  Cartier: ['Santos', 'Tank Must'],
}

export const sizes = ['Small', 'Medium', 'Large', 'Jumbo'] as const
export const materials = ['Caviar leather', 'Lambskin', 'Togo', 'Canvas', 'Steel'] as const
export const colours = ['Black', 'Beige', 'Navy', 'Gold', 'Etoupe'] as const
export const hardware = ['Gold-tone', 'Silver-tone', 'Ruthenium', 'Palladium'] as const
export const inclusions = ['Box', 'Dust bag', 'Authenticity card', 'Receipt'] as const

export const photoSlots = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'base', label: 'Base' },
  { id: 'inside', label: 'Inside' },
  { id: 'stamp', label: 'Stamp' },
  { id: 'hardware', label: 'Hardware', hint: 'Clasp, close' },
  { id: 'strap', label: 'Strap', hint: 'Chain and leather' },
  { id: 'marks', label: 'Each mark', hint: 'One photo per mark' },
] as const

export const knownMarks = [
  'Corner wear',
  'Scuffs',
  'Scratches on hardware',
  'Marks inside',
  'Creases',
  'Odour',
] as const

/** Recent sales of the same model, size and grade, for the price chart. */
export const recentSales = [7_900, 8_300, 8_500, 8_700, 8_950, 9_200] as const

export const sampleThumb = imageAsset(
  'products/classic-flap-medium.webp',
  'Classic Double Flap',
  'mist',
)
