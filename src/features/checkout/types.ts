import type { PostalAddress } from '@/features/account'
import type { Product } from '@/features/catalog'

export type DeliveryMethod = 'collect' | 'courier'
export type PaymentMethod = 'card' | 'apple-pay' | 'google-pay'

export interface CollectionSlot {
  /** ISO date (YYYY-MM-DD). */
  date: string
  time: string
}

export type Delivery =
  { method: 'courier'; address: PostalAddress } | { method: 'collect'; slot: CollectionSlot }

export interface OrderTotals {
  pieces: number
  /** Null when tax is settled at collection rather than at checkout. */
  tax: number | null
  taxLabel: string
  delivery: number
  /** What is charged now. */
  dueNow: number
}

export interface Order {
  id: string
  /** ISO timestamp. */
  placedAt: string
  paidWith: string
  customer: { name: string; firstName: string; email: string; address: PostalAddress }
  items: readonly Product[]
  delivery: Delivery
  totals: OrderTotals
}
