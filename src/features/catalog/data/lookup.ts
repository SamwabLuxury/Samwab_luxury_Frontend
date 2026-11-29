import type { Product } from '../types'
import { demoProducts } from './products.mock'
import { products } from './stock'

const byId = new Map<string, Product>([...demoProducts, ...products].map((item) => [item.id, item]))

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
  'shopping-tote-quilted-black',
  'twist-epi-pink',
  'cabata-nano-teal',
  'lucia-maiolica',
]
