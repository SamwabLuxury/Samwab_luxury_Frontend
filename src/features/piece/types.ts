import type { MediaAsset } from '@/shared/ui'

export interface GalleryShot {
  id: string
  caption: string
  /** What to look at in it, e.g. "Shallow; the grain still runs through the letters." */
  note?: string
  asset: MediaAsset
  /** Tailwind object-position class to frame a detail of the photo, e.g. "object-[30%_80%]". */
  focus?: string
  /** True when staff gave the photo no name or note: `caption` is only "Photo 3", so Look
   * closer shows no title for it (D106). */
  untitled?: boolean
}

/** A flaw found at grading, pinned on the photo by percentage coordinates. */
export interface ConditionMark {
  id: string
  label: string
  note: string
  x: number
  y: number
}

export interface ComparableSale {
  id: string
  price: number
  date: string
  note: string
}

export interface PriceAdjustment {
  id: string
  label: string
  note: string
  amount: number
}

export interface PricingBreakdown {
  headline: string
  comparables: readonly ComparableSale[]
  adjustments: readonly PriceAdjustment[]
  note: string
}

export interface VerificationStep {
  id: string
  title: string
  body: string
}

/** A measurement for the size guide, in centimetres ("Length 28"). */
export interface Measurement {
  label: string
  cm: number
}

export interface SizeGuide {
  /** The size as the house names it, e.g. "28" or "28 cm"; null when it has none. */
  label: string | null
  measurements: readonly Measurement[]
}

export interface PieceDetails {
  /** Position in its drop, e.g. lot 1 of 8. Absent for vault pieces. */
  lot?: { number: number; of: number }
  /** Italic line under the name, e.g. "Gold Togo, palladium hardware · 2019". */
  subtitle: string
  description: string
  gallery: readonly GalleryShot[]
  marksPhoto: MediaAsset
  marks: readonly ConditionMark[]
  pricing: PricingBreakdown
  /**
   * F34: present when buyers may make an offer (E44): the smallest offer in whole dollars, and
   * whether an accepted offer holds it for another buyer.
   */
  offers?: { minimum: number; reserved: boolean }
  specs: readonly { label: string; value: string }[]
  /** For "Size guide"; absent when nothing about its size is known. */
  size?: SizeGuide
  /** Shipping or legal restriction shown as a bar under the header (exotic materials). */
  notice?: string
  /** F36 (E69): its drop, and the lots either side for the page's arrows. */
  drop?: {
    number: number
    name: string
    /** F37 (E70): when it opens to everyone, for "presented live Thu 18:00". */
    opensAt?: string
    previous: string | null
    next: string | null
  }
}
