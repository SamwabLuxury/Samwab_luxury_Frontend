/**
 * Turns API listings into the app's `Product`, so cards, grids and the piece page work the same
 * whichever source the data comes from.
 */
import { fromMoney } from '@/shared/api'
import type { MediaAsset } from '@/shared/ui'
import type { Grade, Keeper, Product } from '../types'
import type {
  AuthenticationBasis,
  ConditionGrade,
  CustodyStatus,
  ListingDetailDto,
  ListingDto,
  MediaDto,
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

const custodyLabels: Record<CustodyStatus, string> = {
  in_vault: 'In vault',
  at_intake: 'At intake',
  in_transit: 'In transit',
  with_owner: 'With seller',
  with_buyer: 'With buyer',
}

/** Photos for the shop, in the order staff set. */
export function listingPhotos(listing: ListingDto): MediaDto[] {
  return listing.piece.media
    .filter((media) => media.kind === 'listing')
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
}

export function toMediaAsset(media: MediaDto, size: keyof MediaDto['sizes']): MediaAsset {
  return { src: media.sizes[size], alt: media.alt, tone: 'stone' }
}

const NO_PHOTO: MediaAsset = { src: '', alt: '', tone: 'stone' }

export function toProduct(listing: ListingDto | ListingDetailDto): Product {
  const { piece } = listing
  const price = fromMoney(listing.ask)
  const sales = 'price_explainer' in listing ? listing.price_explainer?.recent_sales : null
  const [cover] = listingPhotos(listing)
  const keeper: Keeper = listing.fulfilment === 'from_vault' ? 'samwab' : 'partner'

  return {
    id: listing.id,
    passportNumber: piece.passport_number ?? '',
    name: piece.title,
    designer: piece.brand.name,
    grade: piece.condition_grade ? grades[piece.condition_grade] : 'Excellent',
    checkedBy: piece.authentication_basis ? checkers[piece.authentication_basis] : 'Pending',
    keeper,
    custody: custodyLabels[piece.custody_status],
    year: piece.production_year ?? null,
    price,
    currency: 'USD',
    fairPrice: sales
      ? { low: fromMoney(sales.low), high: fromMoney(sales.high) }
      : { low: price, high: price },
    provenance: keeper === 'samwab' ? 'In vault' : 'From seller',
    inclusions: piece.lot_record.find((row) => /inclu|comes with/i.test(row.label))?.value ?? '',
    status: listing.status === 'sold' ? 'sold' : 'available',
    addedAt: listing.published_at ?? '',
    image: cover ? toMediaAsset(cover, 'thumb') : NO_PHOTO,
  }
}
