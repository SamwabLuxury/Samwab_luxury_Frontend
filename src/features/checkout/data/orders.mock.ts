/** Placeholder order history until the orders API exists. */
import { demoUser } from '@/features/account'
import { getProduct } from '@/features/catalog'
import { computeTotals } from '../lib/totals'
import type { Delivery, Order } from '../types'

const delivery: Delivery = { method: 'courier', address: demoUser.address }
const items = [getProduct('kelly-28-gold-togo'), getProduct('datejust-36-jubilee')]

/** The order from the design, so its confirmation and receipt can always be opened directly. */
export const seedOrders: readonly Order[] = [
  {
    id: '2611-0042',
    number: '2611-0042',
    status: 'paid',
    placedAt: '2026-11-18T10:21:00',
    paidWith: 'Visa',
    customer: {
      name: demoUser.name,
      firstName: demoUser.firstName,
      email: demoUser.email,
      address: demoUser.address,
    },
    items,
    delivery,
    totals: computeTotals(items, delivery),
  },
]

/** Where collections happen, and when the vault can hand pieces over. */
export const collectionPoint = {
  name: 'Vault 1, Illinois',
  readyFrom: '2026-11-26',
  times: ['11:00', '14:00', '16:30'],
  days: 5,
} as const
