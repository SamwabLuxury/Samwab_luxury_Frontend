import { useMemo, useReducer, type ReactNode } from 'react'
import { findProduct, type Product } from '@/features/catalog'
import { BagContext, type BagContextValue } from './bagContext'
import { bagReducer, type BagState } from './bagReducer'

/** Placeholder bag contents until the cart API exists. */
const initialState: BagState = {
  itemIds: ['kelly-28-gold-togo', 'datejust-36-jubilee'],
  savedIds: [],
}

const resolve = (ids: readonly string[]): Product[] =>
  ids.map(findProduct).filter((product): product is Product => product !== undefined)

export function BagProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(bagReducer, initialState)

  const value = useMemo<BagContextValue>(() => {
    const items = resolve(state.itemIds)
    return {
      items,
      saved: resolve(state.savedIds),
      count: items.length,
      subtotal: items.reduce((sum, item) => sum + item.price, 0),
      add: (id) => dispatch({ type: 'add', id }),
      remove: (id) => dispatch({ type: 'remove', id }),
      saveForLater: (id) => dispatch({ type: 'saveForLater', id }),
      moveToBag: (id) => dispatch({ type: 'moveToBag', id }),
      clear: () => dispatch({ type: 'clear' }),
    }
  }, [state])

  return <BagContext value={value}>{children}</BagContext>
}
