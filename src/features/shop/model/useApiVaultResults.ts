import { useMemo } from 'react'
import { getListingFacets, toProduct, type Product } from '@/features/catalog'
import { useQuery } from '@/shared/api'
import { PRICE_BANDS, applyFilters, type VaultFilters } from './vaultFilters'
import { facetsQuery, listingsQuery, needsClientFiltering } from './vaultQueries'
import { suggestionCandidates, type VaultResults } from './vaultResults'

/** Vault results from GET /listings/ and /listings/facets/. */
export function useApiVaultResults(
  _inventory: readonly Product[],
  filters: VaultFilters,
  visibleCount: number,
): VaultResults {
  // House counts ignore the house filter, so this also names every house and its slug.
  const facetsPlan = facetsQuery(filters)
  const facets = useQuery(facetsPlan.key, facetsPlan.fetch)
  const clientSide = needsClientFiltering(filters)
  const listingsPlan = facets.data ? listingsQuery(filters, visibleCount, facets.data) : null
  const listings = useQuery(listingsPlan?.key ?? null, (signal) =>
    listingsPlan ? listingsPlan.fetch(signal) : Promise.reject(new Error('No facets yet')),
  )

  // "See Hermès at any price" needs counts without the price filter.
  const wantsAnyPrice = filters.price !== null && filters.designers.length > 0
  const anyPrice = useQuery(wantsAnyPrice ? 'facets:{}' : null, (signal) =>
    getListingFacets({}, signal),
  )

  return useMemo<VaultResults>(() => {
    const failed =
      facets.status === 'error' ? facets : listings.status === 'error' ? listings : null
    const retry = () => {
      facets.retry()
      listings.retry()
    }
    const products = (listings.data?.items ?? []).map(toProduct)
    const results = clientSide ? applyFilters(products, filters) : products
    const band = filters.price ? PRICE_BANDS[filters.price] : null

    /** Counts the API can give exactly; a suggestion without one isn't offered. */
    const countFor = (patch: Partial<VaultFilters>): number => {
      if (patch.price === null) {
        return (anyPrice.data?.brands ?? [])
          .filter((house) => filters.designers.includes(house.name))
          .reduce((sum, house) => sum + house.count, 0)
      }
      // Every house under the top price: exact only when the band starts at zero.
      return band?.min === 0 ? (facets.data?.total ?? 0) : 0
    }

    return {
      status: failed ? 'error' : listings.data ? 'ready' : 'loading',
      error: failed?.error ?? null,
      retry,
      visible: results.slice(0, visibleCount),
      matching: clientSide ? results.length : (listings.data?.count ?? results.length),
      inventoryTotal: facets.data?.total ?? 0,
      houses: (facets.data?.brands ?? [])
        .map((house) => ({ designer: house.name, count: house.count }))
        .sort((a, b) => b.count - a.count || a.designer.localeCompare(b.designer)),
      suggestions: suggestionCandidates(filters)
        .map((candidate) => ({ ...candidate, count: countFor(candidate.patch) }))
        .filter((suggestion) => suggestion.count > 0),
    }
  }, [facets, listings, anyPrice.data, clientSide, filters, visibleCount])
}
