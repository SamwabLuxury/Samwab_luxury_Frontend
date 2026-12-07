/**
 * The catalog's server-safe public API: requests and mapping only, no React. For code that also
 * runs on the server (src/server/prefetch.ts) and for other features' request modules.
 */
export { getListingFacets, listListings } from './api/catalogApi'
export { toProduct } from './api/mapListing'
export type { ListingFilters, LotDto, ShopFacetsDto } from './api/types'
