import { useMemo } from 'react'
import {
  getListingFacets,
  listListings,
  toProduct,
  type ListingFilters,
  type Product,
} from '@/features/catalog'
import { toCents, useQuery } from '@/shared/api'
import { DEFAULT_FILTERS, PRICE_BANDS, applyFilters, type VaultFilters } from './vaultFilters'
import { suggestionCandidates, type VaultResults } from './vaultResults'

/** Ceiling when a filter has to be applied here rather than by the API. */
const CLIENT_FILTER_LIMIT = 1_000

/**
 * The API filters by one house and a top price. Several houses, "kept by", a lowest price and
 * other sort orders aren't supported there yet, so for those the matching pieces are loaded and
 * filtered here.
 */
function needsClientFiltering(filters: VaultFilters): boolean {
  const band = filters.price ? PRICE_BANDS[filters.price] : null
  return (
    filters.designers.length > 1 ||
    filters.keeper !== null ||
    (band !== null && band.min > 0) ||
    filters.sort !== DEFAULT_FILTERS.sort
  )
}

/** The filters the API applies itself: a top price, a category, "new only" and "this week". */
function serverSideFilters(filters: VaultFilters): ListingFilters {
  const band = filters.price ? PRICE_BANDS[filters.price] : null
  return {
    ...(band && Number.isFinite(band.max) ? { price_max: toCents(band.max) } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.condition === 'new' ? { condition_min: 'new' as const } : {}),
    ...(filters.fresh === 'week' ? { new_this_week: true } : {}),
  }
}

/** Vault results from GET /listings/ and /listings/facets/. */
export function useApiVaultResults(
  _inventory: readonly Product[],
  filters: VaultFilters,
  visibleCount: number,
): VaultResults {
  // House counts ignore the house filter, so this also names every house and its slug.
  const base = serverSideFilters(filters)
  const baseKey = JSON.stringify(base)
  const facets = useQuery(`facets:${baseKey}`, (signal) => getListingFacets(base, signal))

  const slugByName = useMemo(
    () => new Map(facets.data?.brands.map((brand) => [brand.name, brand.slug])),
    [facets.data],
  )
  const clientSide = needsClientFiltering(filters)
  const [onlyHouse] = filters.designers
  const brand = filters.designers.length === 1 && onlyHouse ? slugByName.get(onlyHouse) : undefined
  const serverFilters: ListingFilters = { ...base, ...(brand ? { brand } : {}) }
  const limit = clientSide ? CLIENT_FILTER_LIMIT : visibleCount
  const listingsKey = facets.data ? `listings:${JSON.stringify(serverFilters)}:${limit}` : null
  const listings = useQuery(listingsKey, (signal) => listListings(serverFilters, limit, signal))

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
