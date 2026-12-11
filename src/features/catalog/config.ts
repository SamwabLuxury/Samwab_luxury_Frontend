import type { Product } from './types'

/**
 * Sellers' bags (listed from home, `checked_by_samwab`, build E43) can't be bought yet: the API
 * refuses them at checkout (`seller_shipping_not_ready`) until seller shipping exists and its
 * `DJANGO_SELLER_HELD_SALES_OPEN` is on. Turn this on with it, when the lead says so.
 */
export const SELLER_HELD_SALES_OPEN = false

/** Whether checkout takes this piece today: every vault piece; sellers' bags once shipping opens. */
export function canBuyOnline(product: Pick<Product, 'keeper'>): boolean {
  return product.keeper !== 'partner' || SELLER_HELD_SALES_OPEN
}
