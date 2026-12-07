/**
 * What the vault asks the API, as plain functions with no React in them: `useApiVaultResults`
 * reads through them in the browser, and the server through them when it renders /shop, so both
 * use the same query keys and the server's answers are found again on the page.
 */
import {
  getListingFacets,
  listListings,
  type ListingFilters,
  type ShopFacetsDto,
} from '@/features/catalog/server'
import { toCents } from '@/shared/api/money'
import { DEFAULT_FILTERS, PARAM, PRICE_BANDS, type VaultFilters } from './vaultFilters'

/** Pieces shown before "Show more" (two rows of four on a computer, four of two on a phone). */
export const FIRST_PAGE = 8
/** Pieces each "Show more" adds. */
export const PAGE_SIZE = 24

/** Ceiling when a filter has to be applied here rather than by the API. */
export const CLIENT_FILTER_LIMIT = 1_000

/** How many pieces the address asks to see (`?show=32`), never fewer than the first page. */
export function visibleCountFrom(params: URLSearchParams): number {
  const requested = Number(params.get(PARAM.show))
  return Number.isInteger(requested) && requested > FIRST_PAGE ? requested : FIRST_PAGE
}

/**
 * The API filters by one house and a top price. Several houses, "kept by", a lowest price and
 * other sort orders aren't supported there yet, so for those the matching pieces are loaded and
 * filtered here.
 */
export function needsClientFiltering(filters: VaultFilters): boolean {
  const band = filters.price ? PRICE_BANDS[filters.price] : null
  return (
    filters.designers.length > 1 ||
    filters.keeper !== null ||
    (band !== null && band.min > 0) ||
    filters.sort !== DEFAULT_FILTERS.sort
  )
}

/** The filters the API applies itself: a top price, a category, "new only" and "this week". */
export function serverSideFilters(filters: VaultFilters): ListingFilters {
  const band = filters.price ? PRICE_BANDS[filters.price] : null
  return {
    ...(band && Number.isFinite(band.max) ? { price_max: toCents(band.max) } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.condition === 'new' ? { condition_min: 'new' as const } : {}),
    ...(filters.fresh === 'week' ? { new_this_week: true } : {}),
  }
}

/** Facets for the filters the API applies (house counts ignore the house filter). */
export function facetsQuery(filters: VaultFilters) {
  const base = serverSideFilters(filters)
  return {
    key: `facets:${JSON.stringify(base)}`,
    fetch: (signal: AbortSignal) => getListingFacets(base, signal),
  }
}

/** The listings to show, once the facets have named the houses' slugs. */
export function listingsQuery(filters: VaultFilters, visibleCount: number, facets: ShopFacetsDto) {
  const slugByName = new Map(facets.brands.map((brand) => [brand.name, brand.slug]))
  const [onlyHouse] = filters.designers
  const brand = filters.designers.length === 1 && onlyHouse ? slugByName.get(onlyHouse) : undefined
  const serverFilters: ListingFilters = {
    ...serverSideFilters(filters),
    ...(brand ? { brand } : {}),
  }
  const limit = needsClientFiltering(filters) ? CLIENT_FILTER_LIMIT : visibleCount
  return {
    key: `listings:${JSON.stringify(serverFilters)}:${limit}`,
    fetch: (signal: AbortSignal) => listListings(serverFilters, limit, signal),
  }
}
