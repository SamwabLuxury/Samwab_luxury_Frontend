import type { PostalAddress } from '@/features/account'
import type { Product } from '@/features/catalog'

export type PaymentMethod = 'card' | 'apple-pay' | 'google-pay'

/** Members send their own courier; the only delivery method. */
export interface Delivery {
  method: 'courier'
  address: PostalAddress
}

export interface OrderTotals {
  pieces: number
  tax: number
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
