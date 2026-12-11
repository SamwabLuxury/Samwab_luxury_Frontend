// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  collectSeed,
  seedDrops,
  seedLegalText,
  seedLegalTexts,
  seedPassportRecord,
  seedPiece,
  seedVault,
  toSearchParams,
  type Found,
} from './prefetch'

const json = (body: unknown) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })

const drop = (number: number, phase: string) => ({
  number,
  name: 'Everyday Classics',
  description: '',
  phase,
  early_access_at: '2026-12-02T00:00:00Z',
  opens_at: '2026-12-04T00:00:00Z',
  closes_at: '2026-12-07T05:59:00Z',
  lot_count: 0,
  sold_count: 0,
})
const page = (results: unknown[], extra = {}) => ({ next: null, previous: null, results, ...extra })

let requested: string[]

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_DATA_SOURCE', 'api')
  vi.stubEnv('SAMWAB_API_ORIGIN', 'https://api.example.test')
  requested = []
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

function serve(answer: (url: URL) => Response | Promise<Response>) {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: string, init?: RequestInit) => {
      const url = new URL(input)
      requested.push(`${url.pathname}${url.search}`)
      expect(init).not.toHaveProperty('credentials')
      return answer(url)
    }),
  )
}

describe('server prefetch', () => {
  it('reads the drop schedule under the keys useDrops uses, with the lots of the open drop', async () => {
    serve((url) => {
      if (url.pathname === '/api/v1/drops/' && url.searchParams.get('phase') === 'closed')
        return json(page([drop(2, 'closed')]))
      if (url.pathname === '/api/v1/drops/')
        return json(page([drop(3, 'open'), drop(4, 'upcoming')]))
      return json({ ...drop(Number(url.pathname.split('/')[4]), 'open'), lots: [] })
    })
    const seed = await collectSeed([seedDrops])
    expect(Object.keys(seed).sort()).toEqual(['drop:2', 'drop:3', 'drops:closed', 'drops:running'])
    expect(requested.every((path) => path.startsWith('/api/v1/drops/'))).toBe(true)
  })

  it('reads the vault for the address, as the shop asks for it', async () => {
    serve((url) =>
      url.pathname.endsWith('/facets/')
        ? json({ total: 3, brands: [{ name: 'Hermès', slug: 'hermes', count: 2 }], categories: [] })
        : json(page([], { count: 0 })),
    )
    const seed = await collectSeed([seedVault(toSearchParams({ designer: 'Hermès', show: '32' }))])
    expect(Object.keys(seed).sort()).toEqual(['facets:{}', 'listings:{"brand":"hermes"}:32'])
  })

  it('keeps what came back before the deadline and leaves the rest to the browser', async () => {
    serve((url) =>
      url.searchParams.get('phase') === 'closed'
        ? new Promise<Response>(() => undefined)
        : json(page([])),
    )
    const seed = await collectSeed([seedDrops], 50)
    expect(Object.keys(seed)).toEqual(['drops:running'])
  })

  it('seeds a piece page with the listing it already has, then its passport', async () => {
    serve((url) => json({ public_code: 'K28-0042', requested: url.pathname }))
    const listing = { id: 'abc', piece: { passport_code: 'K28-0042' } }
    const seed = await collectSeed([seedPiece('abc', listing as never)])
    expect(Object.keys(seed).sort()).toEqual(['listing:abc', 'passport-record:k28-0042'])
    expect(requested).toEqual(['/api/v1/passports/K28-0042/'])
  })

  it('seeds a custody record under the key the verify page reads, and spots a missing one', async () => {
    serve((url) =>
      url.pathname.endsWith('/NOPE/')
        ? new Response(JSON.stringify({ status: 404, code: 'not_found', detail: 'x' }), {
            status: 404,
            headers: { 'Content-Type': 'application/problem+json' },
          })
        : json({ public_code: 'K28-0042' }),
    )
    const found: Found = { missing: false }
    const seed = await collectSeed([seedPassportRecord('K28-0042', found)])
    expect(seed).toEqual({ 'passport-record:k28-0042': { public_code: 'K28-0042' } })
    expect(found.missing).toBe(false)

    const gone: Found = { missing: false }
    await collectSeed([seedPassportRecord('NOPE', gone)])
    expect(gone.missing).toBe(true)
  })

  it('seeds the legal texts as a visitor sees them, and spots a text not published', async () => {
    const text = { kind: 'terms_of_service', title: 'Terms of service', version: '1' }
    serve((url) => {
      if (url.pathname === '/api/v1/legal-documents/') return json(page([text]))
      if (url.pathname === '/api/v1/legal-documents/terms_of_service/')
        return json({ ...text, body: 'Words.' })
      return new Response(JSON.stringify({ status: 404, code: 'not_found', detail: 'x' }), {
        status: 404,
        headers: { 'Content-Type': 'application/problem+json' },
      })
    })
    const found: Found = { missing: false }
    const seed = await collectSeed([seedLegalTexts, seedLegalText('terms_of_service', found)])
    expect(seed['legal:visitor']).toEqual([text])
    expect(seed['legal:terms_of_service:visitor']).toEqual({ ...text, body: 'Words.' })
    expect(found.missing).toBe(false)

    const gone: Found = { missing: false }
    expect(await collectSeed([seedLegalText('storage_terms', gone)])).toEqual({})
    expect(gone.missing).toBe(true)
  })

  it('asks nothing when the site runs on placeholder data', async () => {
    vi.stubEnv('NEXT_PUBLIC_DATA_SOURCE', 'mock')
    serve(() => json(page([])))
    expect(await collectSeed([seedDrops])).toEqual({})
    expect(requested).toEqual([])
  })
})
