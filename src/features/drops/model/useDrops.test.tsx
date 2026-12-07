import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { kellyListing } from '@/test/fixtures/listings'
import { defaultPhase, useApiDropsForTest } from './useDrops'

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } })

/** The answers from "Samwab API: sign-in and the homepage", the drops section. */
const running = {
  next: null,
  previous: null,
  results: [
    {
      number: 3,
      name: 'Everyday Classics',
      description: '',
      phase: 'open',
      early_access_at: '2026-11-30T16:02:08Z',
      opens_at: '2026-12-01T16:02:08Z',
      closes_at: '2026-12-05T18:02:08Z',
      lot_count: 2,
      sold_count: 0,
    },
    {
      number: 4,
      name: '',
      description: '',
      phase: 'upcoming',
      early_access_at: '2026-12-06T18:02:08Z',
      opens_at: '2026-12-07T18:02:08Z',
      closes_at: '2026-12-10T18:02:08Z',
      lot_count: 0,
      sold_count: 0,
    },
  ],
}
const dropThree = {
  ...running.results[0],
  you_have_early_access: false,
  lots: [
    { ...kellyListing, id: 'lot-2', lot_number: 2, sold_at: null },
    { ...kellyListing, id: 'lot-1', lot_number: 1, sold_at: null },
  ],
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('the drop schedule from the API', () => {
  it('finds the open drop with its lots (featured first), and the next one', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input), 'http://localhost')
        if (url.pathname === '/api/v1/drops/' && url.searchParams.get('phase') === 'closed') {
          return json({ next: null, previous: null, results: [] })
        }
        if (url.pathname === '/api/v1/drops/') return json(running)
        if (url.pathname === '/api/v1/drops/3/') return json(dropThree)
        throw new Error(`Unexpected ${url.pathname}${url.search}`)
      }),
    )

    const { result } = renderHook(() => useApiDropsForTest())
    await waitFor(() => expect(result.current.status).toBe('ready'))
    const { schedule } = result.current

    expect(schedule.open).toMatchObject({
      number: 3,
      title: 'Everyday Classics',
      phase: 'live',
      closesAt: '2026-12-05T18:02:08Z',
    })
    expect(schedule.open?.pieces.map((piece) => piece.id)).toEqual(['lot-1', 'lot-2'])
    expect(schedule.upcoming).toMatchObject({
      number: 4,
      phase: 'teaser',
      opensAt: '2026-12-07T18:02:08Z',
    })
    expect(schedule.members).toBeNull()
    expect(schedule.closed).toBeNull()
    expect(defaultPhase(schedule)).toBe('live')
  })
})

describe('while the API has no drops', () => {
  it('stands in the placeholder drops in development, so the home page keeps its design', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json({ next: null, previous: null, results: [] })),
    )
    const { result } = renderHook(() => useApiDropsForTest())
    await waitFor(() => expect(result.current.status).toBe('ready'))

    expect(result.current.schedule.open).toMatchObject({ number: 3, title: 'Everyday Classics' })
    expect(defaultPhase(result.current.schedule)).toBe('live')
  })
})

describe('defaultPhase', () => {
  const none = {
    open: null,
    members: null,
    upcoming: null,
    closed: null,
    teaser: { pieces: [], previews: [] },
  }
  const drop = {
    number: 1,
    title: 'X',
    phase: 'live',
    opensAt: '',
    closesAt: '',
    pieces: [],
  } as const

  it('leads with the liveliest drop there is', () => {
    expect(defaultPhase({ ...none, members: { ...drop, phase: 'early-access' } })).toBe(
      'early-access',
    )
    expect(defaultPhase({ ...none, upcoming: { ...drop, phase: 'teaser' } })).toBe('teaser')
    expect(defaultPhase({ ...none, closed: { ...drop, phase: 'recap' } })).toBe('recap')
    expect(defaultPhase(none)).toBeNull()
  })
})
