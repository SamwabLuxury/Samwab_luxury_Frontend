/**
 * Shapes the Samwab API sends, copied from its OpenAPI schema (/api/v1/schema/).
 * Only the mappers in this folder read them; the rest of the app uses `Product`.
 */
import type { Money } from '@/shared/api'

export type ConditionGrade = 'new' | 'excellent' | 'very_good' | 'good' | 'fair'
export type CustodyStatus = 'with_owner' | 'in_transit' | 'at_intake' | 'in_vault' | 'with_buyer'
export type ListingStatus = 'draft' | 'live' | 'matched' | 'sold' | 'withdrawn' | 'expired'
export type Fulfilment = 'from_vault' | 'from_home'
/** `authenticated_before_it_ships`: a seller's bag, authenticated by LegitApp after it sells. */
export type VerificationLabel =
  'verified' | 'verification_pending' | 'buyer_authenticates' | 'authenticated_before_it_ships'
export type AuthenticationBasis = 'samwab_checked' | 'brand_card' | 'buyer_authenticated'
export type MediaKind = 'listing' | 'condition' | 'flaw'

export interface BrandDto {
  id: string
  name: string
  slug: string
}

export interface CategoryDto {
  id: string
  parent_id: string | null
  name: string
  slug: string
}

export interface ProductModelDto {
  id: string
  brand_id: string
  category_id: string
  name: string
  slug: string
  era_from: number | null
  era_to: number | null
}

export interface MediaDto {
  id: string
  url: string
  /** thumb for grids, medium for the piece page, zoom for the magnifier. */
  sizes: { thumb: string; medium: string; zoom: string }
  kind: MediaKind
  /** Written by staff; may be empty. */
  label: string | null
  caption: string | null
  alt: string
  sort_order?: number
}

export interface PieceDto {
  id: string
  title: string
  description?: string
  brand: BrandDto
  category: CategoryDto
  product_model: ProductModelDto | null
  department?: 'women' | 'men' | 'unisex' | ''
  size_label?: string
  production_year?: number | null
  attributes?: Record<string, unknown>
  condition_grade?: ConditionGrade | ''
  verification_status: 'unverified' | 'verified' | 'not_authentic'
  authentication_basis?: AuthenticationBasis | ''
  custody_status: CustodyStatus
  media: MediaDto[]
  lot_record: { label: string; value: string }[]
  passport_code: string | null
  passport_number: string | null
  /** Samwab's item code, shown as "Nº SW-0003"; null when it has none. */
  item_code?: string | null
  /** The service that checked it, e.g. "LegitApp"; null until checked. */
  checked_with?: string | null
  /** That service's reference for the check, e.g. "E-48213". */
  check_reference?: string | null
  /** Where it is kept, e.g. "Illinois, USA"; null unless it is in the vault. */
  custody_place?: string | null
  /**
   * Its shelf, "Vault 1 · shelf 14-B" (or "Vault 1" before staff type one); null when it isn't in
   * the vault. Build E33. Show as written.
   */
  vault_location?: string | null
}

/** A shop card (GET /listings/). */
export interface ListingDto {
  id: string
  piece: PieceDto
  fulfilment: Fulfilment
  ask: Money
  status: ListingStatus
  reservable: boolean
  reserved_until: string | null
  verification_label: VerificationLabel
  published_at: string | null
  expires_at: string | null
  /** Ticked by staff in the admin: the home page's hero and "Featured" cards. */
  is_featured?: boolean
}

export interface SaleDto {
  sold_on: string
  price: Money
  source: 'samwab' | 'auction' | 'marketplace'
}

export interface PriceExplainerDto {
  recent_sales: {
    grade: ConditionGrade
    days: number
    count: number
    low: Money
    high: Money
    median: Money
    sales: SaleDto[]
  } | null
  adjustments: { label: string; direction: 'add' | 'subtract'; amount: Money }[]
}

/** The piece page (GET /listings/{id}/). */
export interface ListingDetailDto extends ListingDto {
  sold_at: string | null
  price_explainer: PriceExplainerDto | null
  /**
   * E44: whether buyers may make offers (a seller's bag, live, offers on), the smallest offer
   * (half the asking price) and whether an accepted offer holds it. Never her lowest price.
   */
  offers?: { accepted: boolean; minimum: Money | null; reserved: boolean }
  /** E69: the rules its materials carry (exotic, CITES, US only); null when none does. */
  material_notice?: {
    materials: string[]
    exotic: boolean
    cites_listed: boolean
    domestic_only: boolean
    notes: string[]
  } | null
  /** E69: its drop and lot, and the lots either side, round the drop; null outside a drop. */
  drop?: {
    number: number
    name: string
    /** E70: when the drop opens to everyone. */
    opens_at?: string
    lot_number: number
    lot_count: number
    previous_lot: string | null
    next_lot: string | null
  } | null
}

/** A lot in a drop: a listing with its number in the drop. */
export interface LotDto extends ListingDto {
  lot_number: number
  sold_at: string | null
}

export interface FacetDto {
  slug: string
  name: string
  count: number
}

/** GET /listings/facets/ */
export interface ShopFacetsDto {
  total: number
  brands: FacetDto[]
  categories: FacetDto[]
}

/** Filters GET /listings/ and /listings/facets/ accept. Prices in cents. */
export interface ListingFilters {
  q?: string
  brand?: string
  category?: string
  condition_min?: ConditionGrade
  price_max?: number
  /** Only the pieces staff featured (the home page's hero). */
  featured?: boolean
  /** Only pieces put on sale in the last 7 days ("Back in the vault this week"). */
  new_this_week?: boolean
}
