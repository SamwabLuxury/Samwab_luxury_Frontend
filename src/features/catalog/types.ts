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
  /** Code of its public passport (the QR link); null until it has one. */
  passportCode: string | null
  /** Stock-sheet code staff type, e.g. "SW-0003" ("Item Nº" on the card); null when empty. */
  itemCode?: string | null
  /** Ticked by staff: shown with a "Featured" mark. */
  featured?: boolean
  name: string
  designer: string
  /** Null until the piece is graded: then no grade is shown, never a guess. */
  grade: Grade | null
  /** Who authenticated the piece, e.g. "LegitApp". */
  checkedBy: string
  keeper: Keeper
  /** Where it is held, e.g. "Vault 1" or "Partner". */
  custody: string
  /** Its shelf as the API writes it, "Vault 1 · shelf 14-B"; null or absent when not in the vault. */
  vaultLocation?: string | null
  /** Year made; null when the seller doesn't know. */
  year: number | null
  price: number
  currency: 'USD'
  /** Market range for comparable pieces. */
  fairPrice: PriceRange
  /**
   * F34 (E68): while a buyer's checkout holds it, when it goes back on sale if they don't pay
   * (ISO time). Adding to a bag holds nothing; only starting payment does.
   */
  reservedUntil?: string | null
  /** Where the piece was listed, e.g. "Drop 03" or "In Vault 1". */
  provenance: string
  /** Category slug, as the API names it, e.g. "bags" or "small-leather-goods". */
  category: string
  /** Notable extras, e.g. "Palladium hardware" or "box and papers". */
  inclusions: string
  status: ProductStatus
  /** When the piece entered the vault (ISO date), used for "Newest in vault". */
  addedAt: string
  image: MediaAsset
}
