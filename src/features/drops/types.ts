import type { Product } from '@/features/catalog'
import type { MediaAsset } from '@/shared/ui'

/** Lifecycle of a drop; the home page changes shape for each phase. */
export const DROP_PHASES = ['teaser', 'early-access', 'live', 'recap'] as const
export type DropPhase = (typeof DROP_PHASES)[number]

export interface Drop {
  number: number
  title: string
  phase: DropPhase
  /** When the drop opens to everyone (local time; the list gets in 24 hours earlier). */
  opensAt: string
  /** When the drop closes; unsold pieces then join the vault. */
  closesAt: string
  pieces: readonly Product[]
}

export interface TeaserPiece {
  id: string
  image: MediaAsset
}
