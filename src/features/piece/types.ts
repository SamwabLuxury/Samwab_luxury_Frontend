import type { MediaAsset } from '@/shared/ui'

export interface GalleryShot {
  id: string
  caption: string
  asset: MediaAsset
  /** Tailwind object-position class to frame a detail of the photo, e.g. "object-[30%_80%]". */
  focus?: string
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
  specs: readonly { label: string; value: string }[]
  /** Shipping or legal restriction shown as a bar under the header (exotic materials). */
  notice?: string
}
