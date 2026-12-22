import { useSession } from '@/features/account'
import { useQuery } from '@/shared/api'
import { apiOffers, type OffersService } from '../api/offersApi'
import { placeholderOffers } from '../api/placeholderOffers'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'
export const offersService: OffersService = live ? apiOffers : placeholderOffers

/** One conversation and its messages, for its buyer or its seller. */
export function useConversation(id: string) {
  const { user } = useSession()
  return useQuery(user ? `conversation:${id}:${user.email}` : null, (signal) =>
    offersService.conversation(id, signal),
  )
}
