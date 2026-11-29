import type { PostalAddress } from '@/features/account'
import type { Product } from '@/features/catalog'
import type { Delivery, OrderTotals } from '../types'
import { UNITED_STATES } from './address'

/** Sales tax by US state, as a fraction. Placeholder until tax is calculated by the payments provider. */
const SALES_TAX: Record<string, { rate: number; name: string }> = {
  NY: { rate: 0.08875, name: 'New York' },
}

/** What an order costs. Destination sales tax is paid now. */
export function computeTotals(items: readonly Product[], delivery: Delivery): OrderTotals {
  const pieces = items.reduce((sum, item) => sum + item.price, 0)

  const region = taxRegion(delivery.address)
  const tax = region ? Math.round(pieces * region.rate) : 0
  return {
    pieces,
    tax,
    taxLabel: region ? `Sales tax · ${region.name}` : 'Sales tax',
    delivery: 0,
    dueNow: pieces + tax,
  }
}

export function salesTaxRate(address: PostalAddress): number | undefined {
  return taxRegion(address)?.rate
}

function taxRegion(address: PostalAddress) {
  return address.country === UNITED_STATES ? SALES_TAX[address.region] : undefined
}
