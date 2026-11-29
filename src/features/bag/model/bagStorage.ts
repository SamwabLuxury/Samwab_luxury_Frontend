import type { BagState } from './bagReducer'

export const BAG_KEY = 'samwab.bag'

const EMPTY: BagState = { itemIds: [], savedIds: [] }

const idsFrom = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []

/** The bag left on this browser; empty when there is none or storage is unavailable. */
export function loadBag(): BagState {
  try {
    const stored = JSON.parse(localStorage.getItem(BAG_KEY) ?? 'null') as Partial<BagState> | null
    return stored ? { itemIds: idsFrom(stored.itemIds), savedIds: idsFrom(stored.savedIds) } : EMPTY
  } catch {
    return EMPTY
  }
}

export function saveBag(state: BagState) {
  try {
    localStorage.setItem(BAG_KEY, JSON.stringify(state))
  } catch {
    // Private windows may refuse storage; the bag still works until the page closes.
  }
}
