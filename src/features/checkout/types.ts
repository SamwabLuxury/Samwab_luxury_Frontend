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

/** Where an order stands. Only these four are used by checkout today. */
export type OrderStatus = 'pending_payment' | 'paid' | 'cancelled' | 'refunded' | 'other'

export interface Order {
  /** Used in links; the API's UUID, or the order number for placeholder orders. */
  id: string
  /** What the buyer sees and quotes: "2612-0042". */
  number: string
  status: OrderStatus
  /** ISO timestamp. */
  placedAt: string
  /** How she paid ("Visa", "Apple Pay"…); empty until paid. */
  paidWith: string
  /** While unpaid, the pieces are held until then (ISO timestamp). */
  payBy?: string | null
  /** Why it was cancelled, e.g. "hold_expired" or "buyer_cancelled". */
  cancelReason?: string
  customer: { name: string; firstName: string; email: string; address: PostalAddress }
  items: readonly Product[]
  delivery: Delivery
  totals: OrderTotals
}
