import { fromMoney } from '@/shared/api'
import type { ConversationDto } from '../api/offersApi'

export interface AcceptedOffer {
  /** The agreed price, in dollars. */
  price: number
  payBy: string
  conversationId: string
}

/**
 * F35: the pieces whose price she agreed with the seller and can still pay for, by listing id.
 * Checkout charges this price (E44), so checkout and the bag show it too.
 */
export function acceptedOffers(
  conversations: readonly ConversationDto[] | undefined,
  now = Date.now(),
): Map<string, AcceptedOffer> {
  const found = new Map<string, AcceptedOffer>()
  for (const each of conversations ?? []) {
    const held = each.reservation
    if (each.role !== 'buyer' || !held?.for_me) continue
    if (new Date(held.pay_by).getTime() <= now) continue
    found.set(each.listing.id, {
      price: fromMoney(held.amount),
      payBy: held.pay_by,
      conversationId: each.id,
    })
  }
  return found
}
