import { describe, expect, it } from 'vitest'
import { kellyListing } from '@/test/fixtures/listings'
import { toDrop, type DropPageDto } from './dropsApi'

const drop: DropPageDto = {
  number: 4,
  name: 'Everyday Classics',
  description: '',
  phase: 'members',
  early_access_at: '2026-11-26T15:35:16Z',
  opens_at: '2026-11-27T15:35:16Z',
  closes_at: '2026-11-29T15:35:16Z',
  lot_count: 2,
  sold_count: 0,
  you_have_early_access: true,
  lots: [
    { ...kellyListing, id: 'lot-b', lot_number: 2 },
    { ...kellyListing, id: 'lot-a', lot_number: 1 },
  ],
}

describe('toDrop', () => {
  it('maps the API’s phases onto the home page’s', () => {
    expect(toDrop({ ...drop, phase: 'upcoming' }).phase).toBe('teaser')
    expect(toDrop(drop).phase).toBe('early-access')
    expect(toDrop({ ...drop, phase: 'open' }).phase).toBe('live')
    expect(toDrop({ ...drop, phase: 'closed' }).phase).toBe('recap')
  })

  it('lists lots in lot order', () => {
    expect(toDrop(drop)).toMatchObject({
      number: 4,
      title: 'Everyday Classics',
      opensAt: '2026-11-27T15:35:16Z',
      pieces: [{ id: 'lot-a' }, { id: 'lot-b' }],
    })
  })
})
