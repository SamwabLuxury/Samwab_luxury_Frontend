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

/**
 * Where an order stands. After payment: shipped → delivered → (return_requested → returned) →
 * completed. `refunded` once everything has gone back. `other` for anything not handled yet.
 */
export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'shipped'
  | 'delivered'
  | 'return_requested'
  | 'returned'
  | 'completed'
  | 'cancelled'
  | 'refunded'
  | 'other'

/** A refund on the order (build E33). Staff make them; the site only shows them. */
export interface Refund {
  id: string
  amount: number
  /** pending: on its way to her card. sent: it reached it. failed: staff will try again. */
  status: 'pending' | 'sent' | 'failed'
  /** Why, in words, as the API writes it. */
  reasonLabel: string
  /** The order's pieces it was for (listing ids); empty for an amount such as goodwill. */
  listingIds: readonly string[]
  createdAt: string
}

/** Her return, once she asks (build E34). */
export interface ReturnRequest {
  reference: string
  reason: 'changed_mind' | 'not_as_described'
  reasonLabel: string
  status: 'claim_sent' | 'started' | 'declined' | 'checked'
  note: string | null
  /** Our answer to a claim, as written. */
  message: string | null
  /** The vault's address lines once the return has started. */
  sendTo: readonly string[] | null
  requestedAt: string
}

/** Collecting at the vault in person (build E34; hidden until it is switched on). */
export interface Collection {
  vault: string
  address: readonly string[] | null
  hours: string
  status: 'not_booked' | 'booked' | 'collected'
  collectionAt: string | null
  collectorName: string | null
}

/** What happened to the order, and when. */
export interface TimelineStep {
  status: string
  at: string
}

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
  /** When the pieces reached her (ISO timestamp). */
  deliveredAt?: string | null
  /** She may ask for a return until then: delivery + 12 hours (ISO timestamp). */
  returnWindowEndsAt?: string | null
  /** When the sale became final (ISO timestamp). */
  completedAt?: string | null
  /** Her courier's hand-over, only when she sends her own courier. */
  courier?: { carrier: string; trackingNumber: string } | null
  collection?: Collection | null
  returnRequest?: ReturnRequest | null
  /** Every refund, oldest first. */
  refunds?: readonly Refund[]
  /** What has reached her card so far. */
  refunded?: number
  timeline?: readonly TimelineStep[]
}
