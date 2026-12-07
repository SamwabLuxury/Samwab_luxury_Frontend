import { describe, expect, it } from 'vitest'
import { splitStoredPending } from './pendingPayment'

const saved = (...listingIds: string[]) => ({ order: { id: 'order-1' }, listingIds })

describe('splitStoredPending', () => {
  it('keeps the saved order when it holds exactly the bag', () => {
    const stored = saved('a', 'b')
    expect(splitStoredPending(stored, ['a', 'b'])).toEqual({ current: stored, stale: null })
  })

  it('marks it stale when the bag changed, so checkout cancels it (a piece removed)', () => {
    const stored = saved('a', 'b')
    expect(splitStoredPending(stored, ['a'])).toEqual({ current: null, stale: stored })
  })

  it('marks it stale when a piece was added', () => {
    const stored = saved('a')
    expect(splitStoredPending(stored, ['a', 'c'])).toEqual({ current: null, stale: stored })
  })

  it('has nothing to keep or cancel without a saved order', () => {
    expect(splitStoredPending(null, ['a'])).toEqual({ current: null, stale: null })
  })
})
