import { createContext, useContext } from 'react'
import type { SellStepId } from '../data/sell.data'

export interface SellDraft {
  piece: {
    house: string
    model: string
    size: string
    material: string
    colour: string
    hardware: string
    inclusions: readonly string[]
  }
  /** Photo slot ids that have a photo. */
  photos: readonly string[]
  condition: {
    marks: Record<string, string>
    repairs: 'none' | 'by-house' | 'elsewhere'
    exotic: 'no' | 'yes' | 'unsure'
    origin: 'new' | 'pre-owned' | 'gift'
    yearBought: string
    where: string
  }
  price: { asking: number; minimum: number }
  completed: readonly SellStepId[]
}

export const initialDraft: SellDraft = {
  piece: {
    house: 'Chanel',
    model: 'Classic Double Flap',
    size: 'Medium',
    material: 'Caviar leather',
    colour: 'Black',
    hardware: 'Gold-tone',
    inclusions: ['Box', 'Dust bag', 'Authenticity card'],
  },
  photos: [],
  condition: {
    marks: {
      'Corner wear': 'Light rubbing on two corners',
      'Scratches on hardware': 'Fine marks on the clasp',
    },
    repairs: 'none',
    exotic: 'no',
    origin: 'new',
    yearBought: '2019',
    where: '',
  },
  price: { asking: 8_900, minimum: 8_200 },
  completed: [],
}

export interface SellDraftContextValue {
  draft: SellDraft
  update: <K extends keyof SellDraft>(key: K, value: SellDraft[K]) => void
  complete: (step: SellStepId) => void
}

export const SellDraftContext = createContext<SellDraftContextValue | null>(null)

/** The draft being sent in. Kept for the whole flow so members can stop and come back. */
export function useSellDraft(): SellDraftContextValue {
  const context = useContext(SellDraftContext)
  if (!context) throw new Error('useSellDraft must be used inside the sell flow')
  return context
}
