import type { Product } from '@/features/catalog'
import type { Delivery, OrderTotals } from '../types'

/** Sales tax by US state, as a fraction. Placeholder until tax is calculated by the payments provider. */
const SALES_TAX: Record<string, { rate: number; name: string }> = {
  NY: { rate: 0.08875, name: 'New York' },
}

/** What an order costs. Couriered orders pay destination sales tax now; collection tax is settled later. */
export function computeTotals(items: readonly Product[], delivery: Delivery): OrderTotals {
  const pieces = items.reduce((sum, item) => sum + item.price, 0)

  if (delivery.method === 'collect') {
    return {
      pieces,
      tax: null,
      taxLabel: 'Tax on collection · open question',
      delivery: 0,
      dueNow: pieces,
    }
  }

  const region = SALES_TAX[delivery.address.region]
  const tax = region ? Math.round(pieces * region.rate) : 0
  return {
    pieces,
    tax,
    taxLabel: region ? `Sales tax · ${region.name}` : 'Sales tax',
    delivery: 0,
    dueNow: pieces + tax,
  }
}

export function salesTaxRate(region: string): number | undefined {
  return SALES_TAX[region]?.rate
}
