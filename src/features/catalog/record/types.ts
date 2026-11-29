import type { MediaAsset } from '@/shared/ui'

/** What proves a hand-over happened as recorded. */
export type ProofKind = 'film' | 'photos' | 'signature' | 'certificate'

/** Seals are closed or opened; checks examine the piece; moves change where it sits. */
export type HandOverCategory = 'seal' | 'check' | 'move'

/** One hand-over in a piece's chain of custody. */
export interface CustodyEvent {
  id: string
  /** Who or what held it before, e.g. "Its owner". */
  from: string
  /** Who or what holds it after, e.g. "Our courier". */
  to: string
  /** Short stage name for the compact track, e.g. "Vault 1". */
  stage: string
  /** Short date under the stage, e.g. "06.11". */
  date: string
  /** Full timestamp, e.g. "06.11.2026 · 14:02". */
  timestamp: string
  /** Day label for the record list, e.g. "6 Nov". */
  day: string
  title: string
  /** One-line detail, e.g. "Seal 004201 closed in front of the owner". */
  note: string
  body: string
  tags: readonly string[]
  proof: ProofKind
  category: HandOverCategory
  image?: MediaAsset
}

/** A hand-over that has not happened yet. */
export interface UpcomingHandOver {
  id: string
  /** Short stage name for the compact track. */
  stage: string
  title: string
  note: string
}

export interface CustodyRecord {
  /** One-line summary, e.g. "Six hand-overs, never unsealed". */
  summary: string
  seals: number
  /** Unaccounted periods in the record. */
  gaps: number
  /** Hand-overs that have happened, oldest first; the last one is where the piece is now. */
  events: readonly CustodyEvent[]
  upcoming: readonly UpcomingHandOver[]
  /** What happens next, shown under the current event. */
  next: string
}

export type PassportStamp = 'Received' | 'Graded' | 'Verified' | 'Vault'

/** The document every piece carries. */
export interface PassportRecord {
  /** e.g. "Togo · gold · palladium hardware · 2019" */
  description: string
  checkedBy: string
  condition: string
  restoration: string
  custody: string
  /** False while a partner-held piece waits to be checked on arrival. */
  verified: boolean
  stamps: readonly PassportStamp[]
}

export interface PieceRecord {
  passport: PassportRecord
  custody: CustodyRecord
}
