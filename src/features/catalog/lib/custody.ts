import type { Product } from '../types'

/** One-line description of where a piece is and how soon it can ship. */
export function describeCustody(
  product: Pick<Product, 'keeper' | 'custody' | 'passported'>,
): string {
  if (product.passported === false) {
    return `Held in ${product.custody} · authenticated by LegitApp`
  }
  return product.keeper === 'samwab'
    ? 'In the Samwab vault · ready for your courier next business day'
    : 'Partner-held · authenticated on arrival, 4–6 days'
}

/** e.g. "Excellent · 2019 · Palladium hardware" */
export function describeCondition(product: Pick<Product, 'grade' | 'year' | 'inclusions'>): string {
  return [product.grade, product.year, product.inclusions].filter(Boolean).join(' · ')
}
