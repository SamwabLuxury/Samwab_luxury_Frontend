import { paths, routes } from '@/shared/config'
import type { SellStatus, Submission } from '../api/sellApi'

/**
 * Where a bag belongs now, from what the API says: the desk's "Continue" and every page that
 * finds the bag has moved on (a result came in, it was listed) send her here.
 */
export function stepFor(submission: Submission, status: SellStatus): string {
  const id = submission.id
  switch (status.status) {
    case 'draft':
    case 'retake_needed':
      return status.ready_to_check ? paths.sellBagDetails(id) : paths.sellBagPhotos(id)
    case 'more_photos_needed':
      return status.ready_to_check ? paths.sellBagDetails(id) : paths.sellBagCheck(id)
    case 'checking':
      return status.identification === null || status.identification.needs_confirmation
        ? paths.sellBagModel(id)
        : paths.sellBagCheck(id)
    case 'accepted':
      // F21: a bag with LegitApp opens where she follows it (S12).
      return status.authentication?.first_check
        ? paths.sellBagAuthenticate(id)
        : paths.sellBagCheck(id)
    case 'in_review':
    case 'declined':
      return paths.sellBagCheck(id)
    case 'listed':
      return paths.sellBagListed(id)
    case 'withdrawn':
      return routes.sell
  }
}

/**
 * Her bag in one line for the desk: "Chanel Top Handle Flap Bag", else the house, else "Your bag".
 * A model she typed because it wasn't in our list (E62) comes before what she said at the start.
 */
export function bagName(submission: Submission, typedModel?: string | null): string {
  const brand = submission.confirmed_brand ?? submission.claimed_brand
  if (brand && typedModel && !submission.confirmed_product_model) {
    return `${brand.name} ${typedModel}`
  }
  const model = submission.confirmed_product_model ?? submission.claimed_product_model
  if (brand && model) return `${brand.name} ${model.name}`
  return brand ? `Your ${brand.name} bag` : 'Your bag'
}

/** "Chanel Top Handle Flap Bag, Medium" (S9, S10). */
export function bagTitle(submission: Submission, typedModel?: string | null): string {
  const size =
    submission.size_label && submission.size_label !== NOT_SURE ? submission.size_label : ''
  return [bagName(submission, typedModel), size].filter(Boolean).join(', ')
}

export const CONDITIONS = [
  { value: 'new', label: 'New', note: 'Never used, with its tags or wrapping.' },
  {
    value: 'excellent',
    label: 'Excellent',
    note: 'Light signs of use, nothing a buyer would call damage.',
  },
  {
    value: 'very_good',
    label: 'Very good',
    note: 'Gentle wear you can see up close, on the corners, handles or lining.',
  },
  {
    value: 'good',
    label: 'Good',
    note: 'Visible wear, still sound: rubbed corners, marks or scratches.',
  },
  { value: 'fair', label: 'Fair', note: 'Clear wear or damage a buyer should know about.' },
] as const

export const NOT_SURE = 'Not sure'

/** "Lambskin · 2019 · Excellent" (S9, S10). */
export function bagFacts(submission: Submission): string {
  const condition = CONDITIONS.find((each) => each.value === submission.declared_condition)
  return [
    submission.material !== NOT_SURE ? submission.material : '',
    submission.production_year ? String(submission.production_year) : '',
    condition?.label ?? '',
  ]
    .filter(Boolean)
    .join(' · ')
}

/** The front photo, for the small picture of her bag. */
export function frontPhoto(status: SellStatus): string | undefined {
  const front = status.slots.find((slot) => slot.code === 'front' && slot.photo?.url)
  return (front ?? status.slots.find((slot) => slot.photo?.url))?.photo?.url || undefined
}

/** Cents as the Figma writes prices: "$4,800". */
export function dollars(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

/** A typed price, "$4,900" or "4900.50", as cents; null when it isn't a price. */
export function parseDollars(text: string): number | null {
  const plain = text.replace(/[$,\s]/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(plain)) return null
  return Math.round(Number(plain) * 100)
}

/** Samwab's fee on a price, rounded as the API rounds it (half up). */
export function feeOn(cents: number, feeBps: number): number {
  return Math.floor((cents * feeBps) / 10_000 + 0.5)
}
