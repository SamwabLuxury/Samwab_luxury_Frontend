import type { Product } from '@/features/catalog'
import type { MediaAsset, ProgressStep } from '@/shared/ui'

export type HoldingStatus = 'on-its-way' | 'being-checked' | 'in-vault' | 'selling' | 'to-verify'

export type HoldingActionKind = 'track' | 'record' | 'choose' | 'offer' | 'verify'

/** An offer on a piece the member is selling. */
export interface Offer {
  amount: number
  from: string
  /** e.g. "Fri 20 Nov, 18:00" */
  openUntil: string
  listedAt: number
}

/** A piece the member owns, wherever it physically is. */
export interface Holding {
  product: Product
  status: HoldingStatus
  /** One line under the status, e.g. "Paid today, 18 Nov". */
  statusNote: string
  next: { when: string; what: string }
  action: { label: string; kind: HoldingActionKind }
  offer?: Offer
  /** Order milestones and facts for the piece record page. */
  record?: {
    headline: string
    headlineNote: string
    milestones: readonly ProgressStep[]
    facts: readonly { label: string; value: string }[]
    orderId?: string
  }
}

export interface VaultDocument {
  id: string
  title: string
  detail: string
}

/** One yes/no question the buyer answers when they verify a piece themselves. */
export interface VerifyQuestion {
  id: string
  question: string
  yesLabel: string
  shots: readonly { caption: string; image: MediaAsset; focus?: string }[]
}

/** What the member can do with a piece kept in the vault. */
export interface VaultOption {
  id: 'keep' | 'sell' | 'send'
  title: string
  body: string
  /** Mono gold footnote, e.g. "Free until 1 Dec · then a monthly fee (TBD)". */
  note: string
  confirm: string
  done: string
}
