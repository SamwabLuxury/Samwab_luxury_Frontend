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
import type { GalleryShot, Measurement, PieceDetails, PricingBreakdown, SizeGuide } from '../types'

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

/** Measurements staff record in a piece's attributes (centimetres), in the size guide's order. */
const MEASUREMENTS: readonly [string[], string][] = [
  [['length_cm', 'width_cm'], 'Length'],
  [['height_cm'], 'Height'],
  [['depth_cm'], 'Depth'],
  [['handle_drop_cm'], 'Handle drop'],
  [['strap_drop_cm'], 'Strap drop'],
]

/** The size guide from the piece's size label and measured attributes; none when it has neither. */
export function sizeGuideFrom(
  sizeLabel: string | null | undefined,
  attributes: Record<string, unknown> | undefined,
): SizeGuide | undefined {
  const measurements: Measurement[] = []
  for (const [keys, label] of MEASUREMENTS) {
    const value = keys.map((key) => attributes?.[key]).find((item) => typeof item === 'number')
    if (typeof value === 'number' && value > 0) measurements.push({ label, cm: value })
  }
  const label = sizeLabel?.trim() || null
  return label || measurements.length > 0 ? { label, measurements } : undefined
}

/** Builds the piece page's details from an API listing. */
export function toPieceDetails(listing: ListingDetailDto, product: Product): PieceDetails {
  const { piece } = listing
  const photos = listingPhotos(listing)
  const gallery: GalleryShot[] = photos.map((photo, index) => ({
    id: photo.id,
    caption: photo.label || photo.caption || `Photo ${index + 1}`,
    // With a label as its title, the caption says what to look at.
    ...(photo.label && photo.caption ? { note: photo.caption } : {}),
    ...(photo.label || photo.caption ? {} : { untitled: true }),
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
    ...optional('size', sizeGuideFrom(piece.size_label, piece.attributes)),
    ...optional('notice', materialNotice(listing.material_notice)),
    ...(listing.drop
      ? {
          lot: { number: listing.drop.lot_number, of: listing.drop.lot_count },
          drop: {
            number: listing.drop.number,
            name: listing.drop.name,
            ...(listing.drop.opens_at ? { opensAt: listing.drop.opens_at } : {}),
            previous: listing.drop.previous_lot,
            next: listing.drop.next_lot,
          },
        }
      : {}),
    ...optional(
      'offers',
      listing.offers?.accepted && listing.offers.minimum
        ? { minimum: fromMoney(listing.offers.minimum), reserved: listing.offers.reserved }
        : undefined,
    ),
  }
}

/** F36: the notice bar's words for a listing's materials (E69); none for ordinary ones. */
export function materialNotice(notice: ListingDetailDto['material_notice']): string | undefined {
  if (!notice || notice.materials.length === 0) return undefined
  const named = notice.materials.join(', ')
  const what = notice.exotic ? `Exotic leather: ${named}.` : `${named}.`
  const where = notice.cites_listed
    ? ' Ships within the United States only: CITES trade rules stop it crossing borders.'
    : notice.domestic_only
      ? ' Ships within the United States only.'
      : ''
  return [what + where, ...notice.notes].join(' ')
}

function optional<K extends string, V>(key: K, value: V | undefined): { [P in K]?: V } {
  return (value === undefined ? {} : { [key]: value }) as { [P in K]?: V }
}
