import { apiRequest, fetchUpTo } from '@/shared/api'
import type { ListingDetailDto, ListingDto, ListingFilters, ShopFacetsDto } from './types'

/**
 * Live listings matching the filters, newest first, up to `limit` (lots of a drop that hasn't
 * closed are on the drop's page, not here). `count` is the total across every page.
 */
export function listListings(filters: ListingFilters, limit: number, signal?: AbortSignal) {
  return fetchUpTo<ListingDto>('/api/v1/listings/', { ...filters }, limit, signal)
}

/** Totals for the shop's filters; a house's count ignores the house filter. */
export function getListingFacets(filters: ListingFilters, signal?: AbortSignal) {
  return apiRequest<ShopFacetsDto>('/api/v1/listings/facets/', {
    query: { ...filters },
    ...(signal ? { signal } : {}),
  })
}

/** One listing with its price explainer. Sold pieces keep their page; others 404. */
export function getListing(id: string, signal?: AbortSignal) {
  return apiRequest<ListingDetailDto>(`/api/v1/listings/${encodeURIComponent(id)}/`, {
    ...(signal ? { signal } : {}),
  })
}
