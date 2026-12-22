import type { Product } from '@/features/catalog'

/** F35: listing id → the price she agreed with the seller (an accepted offer she can still pay). */
export type AgreedPrices = ReadonlyMap<string, { price: number }>

/**
 * The bag's pieces at the prices she'll pay: an accepted offer replaces the listed price (the
 * server charges it, E44). `listedAt` keeps the listed price of each piece that changed.
 */
export function atAgreedPrices(items: readonly Product[], agreed: AgreedPrices | undefined) {
  const listedAt = new Map<string, number>()
  const priced = items.map((item) => {
    const deal = agreed?.get(item.id)
    if (!deal || deal.price === item.price) return item
    listedAt.set(item.id, item.price)
    return { ...item, price: deal.price }
  })
  return {
    items: priced,
    listedAt,
    subtotal: priced.reduce((sum, item) => sum + item.price, 0),
  }
}
