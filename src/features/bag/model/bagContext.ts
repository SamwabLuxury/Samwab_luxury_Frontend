import { createContext } from 'react'
import type { Product } from '@/features/catalog'

export interface BagContextValue {
  items: readonly Product[]
  saved: readonly Product[]
  count: number
  subtotal: number
  /** Adds a piece (the product itself, so pieces from the API can be shown without a lookup). */
  add: (product: Product) => void
  remove: (id: string) => void
  saveForLater: (id: string) => void
  moveToBag: (id: string) => void
  /** Empties the bag, e.g. once an order is placed. Saved pieces are kept. */
  clear: () => void
  /** Why the last save or move didn't go through (e.g. the saved list is full). */
  savedError: string | null
}

export const BagContext = createContext<BagContextValue | null>(null)
