import type { MediaAsset } from '@/shared/ui'

export type ProductStatus = 'available' | 'sold'
export type Grade = 'New' | 'Excellent' | 'Very good' | 'Good' | 'Fair'

/** Who physically holds the piece: Samwab's own vault, or a vetted partner. */
export type Keeper = 'samwab' | 'partner'

export interface PriceRange {
  low: number
  high: number
}

export interface Product {
  id: string
  /** Samwab passport number, unique per authenticated piece, e.g. "0042 17". */
  passportNumber: string
  name: string
  designer: string
  grade: Grade
  /** Who authenticated the piece, e.g. "Entrupy". */
  checkedBy: string
  keeper: Keeper
  /** Where it is held, e.g. "Vault 1" or "Partner". */
  custody: string
  /** Year made; null when the seller doesn't know. */
  year: number | null
  price: number
  currency: 'USD'
  /** Market range for comparable pieces. */
  fairPrice: PriceRange
  /** Where the piece was listed, e.g. "Drop 03" or "In Vault 1". */
  provenance: string
  /** Notable extras, e.g. "Palladium hardware" or "box and papers". */
  inclusions: string
  status: ProductStatus
  /** When the piece entered the vault (ISO date), used for "Newest in vault". */
  addedAt: string
  image: MediaAsset
}
