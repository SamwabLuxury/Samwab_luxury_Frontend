import type { Keeper, Product } from '@/features/catalog'
import { formatPrice } from '@/shared/lib/formatPrice'

export type PriceBand =
  'under-1000' | 'under-5000' | 'under-10000' | '1000-5000' | '5000-10000' | 'over-10000'
export type SortKey = 'newest' | 'price-asc' | 'price-desc'

export interface VaultFilters {
  designers: readonly string[]
  keeper: Keeper | null
  price: PriceBand | null
  /** Category slug, e.g. "bags" (from the home page's vault tiles). */
  category: string | null
  /** "new": unworn pieces only. */
  condition: 'new' | null
  /** "week": put on sale in the last 7 days ("Back in the vault this week"). Absent when off. */
  fresh?: 'week'
  sort: SortKey
}

interface Option<T extends string> {
  value: T
  label: string
}

export const PRICE_BANDS: Record<PriceBand, { label: string; min: number; max: number }> = {
  'under-1000': { label: 'Under $1,000', min: 0, max: 1_000 },
  'under-5000': { label: 'Under $5,000', min: 0, max: 5_000 },
  'under-10000': { label: 'Under $10,000', min: 0, max: 10_000 },
  '1000-5000': { label: '$1,000 – $5,000', min: 1_000, max: 5_000 },
  '5000-10000': { label: '$5,000 – $10,000', min: 5_000, max: 10_000 },
  'over-10000': { label: 'Over $10,000', min: 10_000, max: Number.POSITIVE_INFINITY },
}

const priceOption = (value: PriceBand): Option<PriceBand> => ({
  value,
  label: PRICE_BANDS[value].label,
})

/** Every band a link may ask for: "Under $5,000" (home tile) and "Under $10,000" (phone chips). */
const ALL_PRICE_OPTIONS = (Object.keys(PRICE_BANDS) as PriceBand[]).map(priceOption)

/** The bands offered in the price menu: side by side, none overlapping. */
export const PRICE_OPTIONS: readonly Option<PriceBand>[] = ALL_PRICE_OPTIONS.filter(
  (option) => option.value !== 'under-5000' && option.value !== 'under-10000',
)

export const KEEPER_OPTIONS: readonly Option<Keeper>[] = [
  { value: 'samwab', label: 'Samwab vault' },
  { value: 'partner', label: 'Partner-held' },
]

export const SORT_OPTIONS: readonly Option<SortKey>[] = [
  { value: 'newest', label: 'Newest in vault' },
  { value: 'price-asc', label: 'Price, low to high' },
  { value: 'price-desc', label: 'Price, high to low' },
]

/** Houses listed before "All N houses" expands the designer menu. */
export const DESIGNER_LIST_LIMIT = 7

export const DEFAULT_FILTERS: VaultFilters = {
  designers: [],
  keeper: null,
  price: null,
  category: null,
  condition: null,
  sort: 'newest',
}

/** URL search-param names, so filtered lists can be shared and survive a reload. */
export const PARAM = {
  designer: 'designer',
  keeper: 'kept',
  price: 'price',
  category: 'category',
  condition: 'condition',
  fresh: 'fresh',
  sort: 'sort',
  show: 'show',
} as const

const pick = <T extends string>(options: readonly Option<T>[], value: string | null): T | null =>
  options.find((option) => option.value === value)?.value ?? null

export function parseFilters(params: URLSearchParams): VaultFilters {
  return {
    designers: params.getAll(PARAM.designer),
    keeper: pick(KEEPER_OPTIONS, params.get(PARAM.keeper)),
    price: pick(ALL_PRICE_OPTIONS, params.get(PARAM.price)),
    category: categorySlug(params.get(PARAM.category)),
    condition: params.get(PARAM.condition) === 'new' ? 'new' : null,
    ...(params.get(PARAM.fresh) === 'week' ? { fresh: 'week' as const } : {}),
    sort: pick(SORT_OPTIONS, params.get(PARAM.sort)) ?? DEFAULT_FILTERS.sort,
  }
}

/** Writes filters into a copy of `params`, leaving unrelated params untouched. */
export function writeFilters(params: URLSearchParams, filters: VaultFilters): URLSearchParams {
  const next = new URLSearchParams(params)
  next.delete(PARAM.designer)
  filters.designers.forEach((designer) => next.append(PARAM.designer, designer))
  setOrDelete(next, PARAM.keeper, filters.keeper)
  setOrDelete(next, PARAM.price, filters.price)
  setOrDelete(next, PARAM.category, filters.category)
  setOrDelete(next, PARAM.condition, filters.condition)
  setOrDelete(next, PARAM.fresh, filters.fresh ?? null)
  setOrDelete(next, PARAM.sort, filters.sort === DEFAULT_FILTERS.sort ? null : filters.sort)
  return next
}

function setOrDelete(params: URLSearchParams, key: string, value: string | null) {
  if (value) params.set(key, value)
  else params.delete(key)
}

export function matchesFilters(product: Product, filters: VaultFilters): boolean {
  if (filters.designers.length > 0 && !filters.designers.includes(product.designer)) return false
  if (filters.keeper && product.keeper !== filters.keeper) return false
  if (filters.category && product.category !== filters.category) return false
  if (filters.condition === 'new' && product.grade !== 'New') return false
  if (filters.fresh === 'week' && !addedThisWeek(product)) return false
  if (filters.price) {
    const band = PRICE_BANDS[filters.price]
    if (product.price < band.min || product.price >= band.max) return false
  }
  return true
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** Put on sale in the last 7 days, as the API's new_this_week counts it. */
function addedThisWeek(product: Product, now = Date.now()): boolean {
  const added = Date.parse(product.addedAt)
  return Number.isFinite(added) && now - added <= WEEK_MS
}

const comparators: Record<SortKey, (a: Product, b: Product) => number> = {
  newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
}

export function applyFilters(products: readonly Product[], filters: VaultFilters): Product[] {
  return products
    .filter((product) => matchesFilters(product, filters))
    .sort(comparators[filters.sort])
}

export interface DesignerCount {
  designer: string
  count: number
}

/** Houses in the vault with how many pieces each, most stocked first. */
export function countByDesigner(products: readonly Product[]): DesignerCount[] {
  const counts = new Map<string, number>()
  products.forEach((product) =>
    counts.set(product.designer, (counts.get(product.designer) ?? 0) + 1),
  )
  return [...counts]
    .map(([designer, count]) => ({ designer, count }))
    .sort((a, b) => b.count - a.count || a.designer.localeCompare(b.designer))
}

export function hasActiveFilters(filters: VaultFilters): boolean {
  return (
    filters.designers.length > 0 ||
    filters.keeper !== null ||
    filters.price !== null ||
    filters.category !== null ||
    filters.condition !== null ||
    filters.fresh !== undefined
  )
}

/** Human summary of the active filters, e.g. ["Hermès", "under $1,000"]. */
export function describeFilters(filters: VaultFilters): string[] {
  const parts: string[] = [...filters.designers]
  if (filters.category) parts.push(categoryLabel(filters.category))
  if (filters.condition === 'new') parts.push('new only')
  if (filters.fresh === 'week') parts.push('back in the vault this week')
  if (filters.keeper)
    parts.push(KEEPER_OPTIONS.find((o) => o.value === filters.keeper)?.label ?? '')
  if (filters.price) {
    const band = PRICE_BANDS[filters.price]
    parts.push(
      band.min === 0
        ? `under ${formatPrice(band.max)}`
        : Number.isFinite(band.max)
          ? `${formatPrice(band.min)}–${formatPrice(band.max)}`
          : `over ${formatPrice(band.min)}`,
    )
  }
  return parts
}

/** A category slug from the URL, or null if it isn't one. */
function categorySlug(value: string | null): string | null {
  return value && /^[a-z0-9-]{1,60}$/.test(value) ? value : null
}

/** "small-leather-goods" → "Small leather goods". */
export function categoryLabel(slug: string): string {
  const words = slug.replace(/-/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
