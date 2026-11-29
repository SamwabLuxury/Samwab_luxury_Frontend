import {
  listingPhotos,
  toMediaAsset,
  type ConditionGrade,
  type ListingDetailDto,
  type Product,
} from '@/features/catalog'
import { fromMoney } from '@/shared/api'
import { formatShortDate, parseLocalDate } from '@/shared/lib/date'
import { formatPrice } from '@/shared/lib/formatPrice'
import { pluralize } from '@/shared/lib/text'
import type { GalleryShot, PieceDetails, PricingBreakdown } from '../types'

const gradeWords: Record<ConditionGrade, string> = {
  new: 'new',
  excellent: 'excellent',
  very_good: 'very good',
  good: 'good',
  fair: 'fair',
}

const saleSources = { samwab: 'Samwab', auction: 'Auction', marketplace: 'Marketplace' } as const

/** Comparable sales shown on the pricing card, most recent first. */
const COMPARABLES_SHOWN = 3

function pricingFrom(listing: ListingDetailDto): PricingBreakdown {
  const explainer = listing.price_explainer
  const sales = explainer?.recent_sales
  return {
    headline: sales
      ? `${pluralize(sales.count, 'sale')} of this design in ${gradeWords[sales.grade]} condition over the last ${sales.days} days, from ${formatPrice(fromMoney(sales.low))} to ${formatPrice(fromMoney(sales.high))}.`
      : 'Priced by our team against recent sales of the same design.',
    comparables: (sales?.sales ?? [])
      .toSorted((a, b) => b.sold_on.localeCompare(a.sold_on))
      .slice(0, COMPARABLES_SHOWN)
      .map((sale, index) => ({
        id: `${sale.sold_on}-${index}`,
        price: fromMoney(sale.price),
        date: formatShortDate(parseLocalDate(sale.sold_on.slice(0, 10))),
        note: saleSources[sale.source],
      })),
    adjustments: (explainer?.adjustments ?? []).map((adjustment, index) => ({
      id: `${adjustment.label}-${index}`,
      label: adjustment.label,
      note: '',
      amount: (adjustment.direction === 'subtract' ? -1 : 1) * fromMoney(adjustment.amount),
    })),
    note: sales ? `Median ${formatPrice(fromMoney(sales.median))}.` : '',
  }
}

/** Builds the piece page's details from an API listing. */
export function toPieceDetails(listing: ListingDetailDto, product: Product): PieceDetails {
  const { piece } = listing
  const photos = listingPhotos(listing)
  const gallery: GalleryShot[] = photos.map((photo, index) => ({
    id: photo.id,
    caption: photo.label || photo.caption || `Photo ${index + 1}`,
    asset: toMediaAsset(photo, 'medium'),
  }))
  const conditionPhoto = piece.media.find((media) => media.kind === 'condition') ?? photos[0]

  return {
    subtitle: [piece.product_model?.name, piece.size_label, piece.production_year]
      .filter(Boolean)
      .join(' · '),
    description: piece.description ?? '',
    gallery:
      gallery.length > 0 ? gallery : [{ id: 'cover', caption: 'Photo', asset: product.image }],
    marksPhoto: conditionPhoto ? toMediaAsset(conditionPhoto, 'medium') : product.image,
    // The API lists flaw photos but not where they sit on the piece, so there's no map to draw yet.
    marks: [],
    pricing: pricingFrom(listing),
    specs: piece.lot_record,
  }
}
