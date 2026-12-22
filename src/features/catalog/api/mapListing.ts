/**
 * Turns API listings into the app's `Product`, so cards, grids and the piece page work the same
 * whichever source the data comes from.
 */
import { fromMoney } from '@/shared/api/money'
import type { MediaAsset } from '@/shared/ui/mediaAsset'
import type { Grade, Keeper, Product } from '../types'
import type {
  AuthenticationBasis,
  ConditionGrade,
  ListingDetailDto,
  ListingDto,
  MediaDto,
  PieceDto,
} from './types'

const grades: Record<ConditionGrade, Grade> = {
  new: 'New',
  excellent: 'Excellent',
  very_good: 'Very good',
  good: 'Good',
  fair: 'Fair',
}

const checkers: Record<AuthenticationBasis, string> = {
  samwab_checked: 'Samwab',
  brand_card: 'Brand card',
  buyer_authenticated: 'You, on arrival',
}

/** A piece's shop photos, in the order staff set (the first is the front). */
export function piecePhotos(piece: PieceDto): MediaDto[] {
  return piece.media
    .filter((media) => media.kind === 'listing')
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
}

/** Photos for the shop, in the order staff set. */
export function listingPhotos(listing: ListingDto): MediaDto[] {
  return piecePhotos(listing.piece)
}

/** The API's condition grade in words ("very_good" → "Very good"). */
export function toGrade(grade: ConditionGrade): Grade {
  return grades[grade]
}

/** Cloudinary's three sizes (longest side), from MEDIA sizes in the backend's settings. */
const PHOTO_WIDTHS = { thumb: 400, medium: 1200, zoom: 2400 } as const

/**
 * A photo from the API. `size` is the one used where the browser can't choose; with the srcset,
 * each screen loads the size it needs (a phone's sharp screen gets the 1200, not the 400).
 * Cloudinary already sends WebP or AVIF (f_auto).
 */
export function toMediaAsset(media: MediaDto, size: keyof MediaDto['sizes']): MediaAsset {
  const srcSet = (Object.keys(PHOTO_WIDTHS) as (keyof typeof PHOTO_WIDTHS)[])
    .map((name) => `${media.sizes[name]} ${PHOTO_WIDTHS[name]}w`)
    .join(', ')
  return { src: media.sizes[size], srcSet, alt: media.alt, tone: 'stone' }
}

const NO_PHOTO: MediaAsset = { src: '', alt: '', tone: 'stone' }

/** "Checked: LegitApp" when the API names the service; otherwise who checked it, or whether it passed. */
export function checkedByOf(piece: PieceDto): string {
  if (piece.checked_with) return piece.checked_with
  if (piece.authentication_basis) return checkers[piece.authentication_basis]
  return piece.verification_status === 'verified' ? 'Verified' : 'Pending'
}

export function toProduct(listing: ListingDto | ListingDetailDto): Product {
  const { piece } = listing
  const price = fromMoney(listing.ask)
  const sales = 'price_explainer' in listing ? listing.price_explainer?.recent_sales : null
  const [cover] = listingPhotos(listing)
  const keeper: Keeper = listing.fulfilment === 'from_vault' ? 'samwab' : 'partner'

  return {
    id: listing.id,
    passportNumber: piece.passport_number ?? '',
    passportCode: piece.passport_code,
    itemCode: piece.item_code ?? null,
    featured: listing.is_featured ?? false,
    name: piece.title,
    designer: piece.brand.name,
    grade: piece.condition_grade ? grades[piece.condition_grade] : null,
    checkedBy: checkedByOf(piece),
    keeper,
    // Where it is kept ("Illinois, USA"); left out until the piece is in the vault.
    custody: piece.custody_place ?? '',
    vaultLocation: piece.vault_location ?? null,
    year: piece.production_year ?? null,
    price,
    currency: 'USD',
    fairPrice: sales
      ? { low: fromMoney(sales.low), high: fromMoney(sales.high) }
      : { low: price, high: price },
    provenance: keeper === 'samwab' ? 'In vault' : 'From seller',
    category: piece.category.slug,
    inclusions: piece.lot_record.find((row) => /inclu|comes with/i.test(row.label))?.value ?? '',
    status: listing.status === 'sold' ? 'sold' : 'available',
    reservedUntil: listing.reserved_until ?? null,
    addedAt: listing.published_at ?? '',
    image: cover ? toMediaAsset(cover, 'thumb') : NO_PHOTO,
  }
}
