import type { Product } from '@/features/catalog'
import { sampleThumb } from '../data/sell.data'
import type { SellDraft } from '../model/draft'

/** The draft as buyers will see it on a passport card, before the piece reaches the vault. */
export function draftToProduct(draft: SellDraft): Product {
  const { piece, price, condition } = draft
  const model = piece.model.replace(/^Classic Double Flap$/, 'Classic Flap')
  return {
    id: 'draft',
    passportNumber: 'on arrival',
    passportCode: null,
    name: `${piece.house} ${model}`,
    designer: piece.house,
    grade: 'Excellent',
    checkedBy: 'On arrival',
    keeper: 'samwab',
    custody: 'With owner',
    year: Number(condition.yearBought) || new Date().getFullYear(),
    price: price.asking,
    currency: 'USD',
    fairPrice: { low: price.minimum, high: price.asking },
    provenance: 'Listed today',
    inclusions: piece.inclusions.join(', '),
    category: 'bags',
    status: 'available',
    addedAt: new Date(0).toISOString(),
    image: sampleThumb,
  }
}
