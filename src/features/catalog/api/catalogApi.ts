// Direct imports (not '@/shared/api'): the server runs these too, without React's client code.
import { apiRequest } from '@/shared/api/client'
import { fetchUpTo, MAX_PAGE_SIZE, type Paginated } from '@/shared/api/pagination'
import type {
  BrandDto,
  CategoryDto,
  ListingDetailDto,
  ListingDto,
  ListingFilters,
  ProductModelDto,
  ShopFacetsDto,
} from './types'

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

/** Active categories in menu order; `parent_id` nests them. */
export function listCategories(signal?: AbortSignal) {
  return apiRequest<Paginated<CategoryDto>>('/api/v1/categories/', {
    query: { page_size: MAX_PAGE_SIZE },
    ...(signal ? { signal } : {}),
  })
}

/** Active brands, alphabetical by slug: the "Find a house" menu. */
export function listBrands(signal?: AbortSignal) {
  return fetchUpTo<BrandDto>('/api/v1/brands/', {}, 1_000, signal)
}

/** Named designs (such as the Kelly 28), by slug; filter by brand and category slugs. */
export function listProductModels(
  filters: { brand?: string; category?: string } = {},
  signal?: AbortSignal,
) {
  return fetchUpTo<ProductModelDto>('/api/v1/product-models/', { ...filters }, 1_000, signal)
}
