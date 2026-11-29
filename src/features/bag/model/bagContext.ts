import { createContext } from 'react'
import type { Product } from '@/features/catalog'

export interface BagContextValue {
  items: readonly Product[]
  saved: readonly Product[]
  count: number
  subtotal: number
  add: (id: string) => void
  remove: (id: string) => void
  saveForLater: (id: string) => void
  moveToBag: (id: string) => void
  /** Empties the bag, e.g. once an order is placed. Saved pieces are kept. */
  clear: () => void
}

export const BagContext = createContext<BagContextValue | null>(null)
