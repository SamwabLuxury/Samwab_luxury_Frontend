/** Save for later (API reference, section 6). Nothing is held: anyone can still buy a saved piece. */
import type { ListingDto } from '@/features/catalog'
import { apiRequest, fetchUpTo } from '@/shared/api'

/** A saved piece: its shop card plus when it was saved. */
export interface SavedListingDto extends ListingDto {
  saved_at: string
}

/** Pieces she saved that are still for sale, most recently saved first (at most 200). */
export async function listSaved(signal?: AbortSignal): Promise<SavedListingDto[]> {
  const { items } = await fetchUpTo<SavedListingDto>('/api/v1/me/saved/', {}, 200, signal)
  return items
}

/**
 * Saves a piece that is for sale. Saving again changes nothing. 404 if it is not for sale;
 * 422 saved_limit_reached past 200 pieces.
 */
export function saveListing(listingId: string) {
  return apiRequest<{ listing_id: string; saved_at: string }>(
    `/api/v1/me/saved/${encodeURIComponent(listingId)}/`,
    { method: 'PUT' },
  )
}

/** Always 204, even if the piece was not saved. */
export function unsaveListing(listingId: string) {
  return apiRequest<void>(`/api/v1/me/saved/${encodeURIComponent(listingId)}/`, {
    method: 'DELETE',
  })
}
