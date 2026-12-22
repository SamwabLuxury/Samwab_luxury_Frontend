import type { ConversationDto } from '../api/offersApi'

export type OfferOutcome = 'none' | 'open' | 'accepted' | 'declined' | 'closed' | 'sold'

/** What became of her latest offer on this piece, for the piece page (Figma 03 · Make an offer). */
export function offerOutcome(conversation: ConversationDto | null, sold: boolean): OfferOutcome {
  const offer = conversation?.latest_offer
  if (!offer) return 'none'
  if (conversation.reservation?.for_me) return 'accepted'
  if (offer.status === 'open') return sold ? 'sold' : 'open'
  if (offer.status === 'declined' || offer.status === 'auto_declined') return 'declined'
  if (offer.status === 'countered') return 'open'
  return sold ? 'sold' : 'closed'
}

export function when(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
