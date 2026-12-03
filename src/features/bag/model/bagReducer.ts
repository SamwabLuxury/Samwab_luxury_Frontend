export interface BagState {
  /** Product ids in the bag, in the order they were added. */
  itemIds: readonly string[]
  /** Product ids set aside with "Save for later". */
  savedIds: readonly string[]
}

export type BagAction =
  | { type: 'add'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'saveForLater'; id: string }
  | { type: 'moveToBag'; id: string }
  | { type: 'clear' }
  /** Drops pieces from the device's saved list (once they are saved on her account). */
  | { type: 'forgetSaved'; ids: readonly string[] }

const without = (ids: readonly string[], id: string) => ids.filter((existing) => existing !== id)
const withAdded = (ids: readonly string[], id: string) => (ids.includes(id) ? ids : [...ids, id])

/** Every piece is one of one, so an id appears at most once across bag and saved list. */
export function bagReducer(state: BagState, action: BagAction): BagState {
  switch (action.type) {
    case 'add':
    case 'moveToBag':
      return {
        itemIds: withAdded(state.itemIds, action.id),
        savedIds: without(state.savedIds, action.id),
      }
    case 'clear':
      return { ...state, itemIds: [] }
    case 'forgetSaved':
      return { ...state, savedIds: state.savedIds.filter((id) => !action.ids.includes(id)) }
    case 'remove':
      return { ...state, itemIds: without(state.itemIds, action.id) }
    case 'saveForLater':
      return {
        itemIds: without(state.itemIds, action.id),
        savedIds: withAdded(state.savedIds, action.id),
      }
  }
}
