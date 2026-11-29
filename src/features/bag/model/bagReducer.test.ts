import { describe, expect, it } from 'vitest'
import { bagReducer, type BagState } from './bagReducer'

const empty: BagState = { itemIds: [], savedIds: [] }

describe('bagReducer', () => {
  it('adds a piece only once', () => {
    const state = bagReducer(bagReducer(empty, { type: 'add', id: 'a' }), { type: 'add', id: 'a' })
    expect(state.itemIds).toEqual(['a'])
  })

  it('moves a piece to the saved list and back', () => {
    const saved = bagReducer(
      { itemIds: ['a', 'b'], savedIds: [] },
      { type: 'saveForLater', id: 'a' },
    )
    expect(saved).toEqual({ itemIds: ['b'], savedIds: ['a'] })

    const restored = bagReducer(saved, { type: 'moveToBag', id: 'a' })
    expect(restored).toEqual({ itemIds: ['b', 'a'], savedIds: [] })
  })

  it('clears the bag but keeps saved pieces', () => {
    expect(bagReducer({ itemIds: ['a'], savedIds: ['b'] }, { type: 'clear' })).toEqual({
      itemIds: [],
      savedIds: ['b'],
    })
  })

  it('removes a piece from the bag', () => {
    expect(
      bagReducer({ itemIds: ['a'], savedIds: [] }, { type: 'remove', id: 'a' }).itemIds,
    ).toEqual([])
  })
})
