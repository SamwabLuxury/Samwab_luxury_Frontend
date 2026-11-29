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
