import { useSession } from '@/features/account'
import { useMemo } from 'react'
import { useQuery } from '@/shared/api'
import { apiOffers, type OffersService } from '../api/offersApi'
import { placeholderOffers } from '../api/placeholderOffers'
import { acceptedOffers } from '../lib/accepted'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'
export const offersService: OffersService = live ? apiOffers : placeholderOffers

/** One conversation and its messages, for its buyer or its seller. */
export function useConversation(id: string) {
  const { user } = useSession()
  return useQuery(user ? `conversation:${id}:${user.email}` : null, (signal) =>
    offersService.conversation(id, signal),
  )
}

/** F34: her own offer conversation on this listing (as its buyer), or null; none signed out. */
export function useMyOfferOn(listingId: string) {
  const { user } = useSession()
  return useQuery(user ? `my-offer:${listingId}:${user.email}` : null, (signal) =>
    offersService.mineOn(listingId, signal),
  )
}

/** F35: all her conversations, as buyer and as seller (one request); none signed out. */
export function useMyConversations() {
  const { user } = useSession()
  return useQuery(user ? `conversations:${user.email}` : null, (signal) =>
    offersService.mine(signal),
  )
}

/**
 * F35: her accepted offers she can still pay for, by listing id (empty while loading or signed
 * out). Asked once per page that needs it: the bag and checkout.
 */
export function useAcceptedOffers() {
  const { data } = useMyConversations()
  return useMemo(() => acceptedOffers(data), [data])
}
