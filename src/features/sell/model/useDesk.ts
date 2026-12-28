import { useSession } from '@/features/account'
import { useQuery } from '@/shared/api'
import { apiDesk, type DeskService } from '../api/deskApi'
import { placeholderDesk } from '../api/placeholderDesk'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'
export const deskService: DeskService = live ? apiDesk : placeholderDesk

/** Her listings for the desk; null while signed out. */
export function useDeskListings() {
  const { user } = useSession()
  return useQuery(user ? `desk-listings:${user.email}` : null, (signal) =>
    deskService.listings(signal),
  )
}

/** The desk's counts: on sale, sold, offers waiting for her ("Offers (n)" in the menu). */
export function useDeskSummary() {
  const { user } = useSession()
  return useQuery(user ? `desk-summary:${user.email}` : null, (signal) =>
    deskService.summary(signal),
  )
}

/** Her pieces kept in the vault and not for sale (F41): the desk's "not listed" rows. */
export function useDeskVaultPieces() {
  const { user } = useSession()
  return useQuery(user ? `desk-vault:${user.email}` : null, (signal) =>
    deskService.vaultPieces(signal),
  )
}
