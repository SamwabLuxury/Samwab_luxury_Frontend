import type { Product } from '../types'

/**
 * "Hermès Kelly 28": the house, then the piece's short name (before its first comma). Pieces
 * whose name already starts with the house (as API titles do) aren't given it twice.
 */
export function pieceTitle(product: Pick<Product, 'designer' | 'name'>): string {
  const short = product.name.split(',')[0] ?? product.name
  return short.toLowerCase().startsWith(product.designer.toLowerCase())
    ? short
    : `${product.designer} ${short}`
}
