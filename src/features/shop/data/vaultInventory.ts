import { products } from '@/features/catalog'
import { currentDrop, nextDrop } from '@/features/drops'

const inDrops = new Set([...currentDrop.pieces, ...nextDrop.pieces].map((piece) => piece.id))

/** Everything on sale between drops: available, and not part of the current or next drop. */
export const vaultInventory = products.filter(
  (product) => product.status === 'available' && !inDrops.has(product.id),
)
