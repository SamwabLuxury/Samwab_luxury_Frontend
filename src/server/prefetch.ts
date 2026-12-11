/**
 * Reads a public page's data on the server, so the page arrives with its pieces in the HTML
 * (search engines, link previews, a first look without waiting) and the browser carries on
 * from there (`QuerySeedProvider`, `useQuery`).
 *
 * Never holds a page for long: the backend can be asleep (Render's free plan), so whatever has
 * not come back within the deadline is left for the browser to load, as before.
 */
import { dropKeys, dropsShownInDetail, getDrop, listDrops } from '@/features/drops/server'
import { facetsQuery, listingsQuery, parseFilters, visibleCountFrom } from '@/features/shop/server'
import { getPassport, type ListingDetailDto } from '@/features/catalog/server'
import { getLegalDocument, legalKeys, listLegalDocuments } from '@/features/legal/server'
import { pieceKeys } from '@/features/piece/server'
import { verifyKeys } from '@/features/verify/server'
import { isApiError } from '@/shared/api/errors'
import type { QuerySeed } from '@/shared/api/QuerySeed'

/** Long enough for an awake backend to answer twice in a row; short enough not to be noticed. */
export const PREFETCH_DEADLINE_MS = 2_500

type Put = (key: string, value: unknown) => void
export type PrefetchTask = (put: Put, signal: AbortSignal) => Promise<unknown>

export const usesApi = () => process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'

/** Runs the tasks side by side and keeps every answer that arrives before the deadline. */
export async function collectSeed(
  tasks: readonly PrefetchTask[],
  deadlineMs = PREFETCH_DEADLINE_MS,
): Promise<QuerySeed> {
  if (!usesApi() || tasks.length === 0) return {}
  const seed: Record<string, unknown> = {}
  const controller = new AbortController()
  const put: Put = (key, value) => {
    if (!controller.signal.aborted) seed[key] = value
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  // Stops waiting at the deadline even if a request ignores being cancelled.
  const deadline = new Promise<void>((resolve) => {
    timer = setTimeout(() => {
      controller.abort()
      resolve()
    }, deadlineMs)
  })
  try {
    await Promise.race([
      Promise.allSettled(tasks.map((task) => task(put, controller.signal))),
      deadline,
    ])
  } finally {
    clearTimeout(timer)
    controller.abort()
  }
  return { ...seed }
}

/** The drop schedule, as `useDrops` reads it: the running and past drops, then their lots. */
export const seedDrops: PrefetchTask = async (put, signal) => {
  const [running, closed] = await Promise.all([
    listDrops({}, signal).then((page) => (put(dropKeys.running, page), page)),
    listDrops({ closed: true }, signal).then((page) => (put(dropKeys.closed, page), page)),
  ])
  await Promise.allSettled(
    dropsShownInDetail(running, closed).map((drop) =>
      getDrop(drop.number, signal).then((page) => put(dropKeys.detail(drop.number), page)),
    ),
  )
}

/** The vault as /shop shows it for this address: its counts, then its first pieces. */
export function seedVault(params: URLSearchParams): PrefetchTask {
  return async (put, signal) => {
    const filters = parseFilters(params)
    const facets = facetsQuery(filters)
    const counts = await facets.fetch(signal)
    put(facets.key, counts)
    const listings = listingsQuery(filters, visibleCountFrom(params), counts)
    put(listings.key, await listings.fetch(signal))
  }
}

/** The home page's "Shop the vault" tiles: which categories have pieces. */
export const seedVaultTiles: PrefetchTask = async (put, signal) => {
  const facets = facetsQuery(parseFilters(new URLSearchParams()))
  put(facets.key, await facets.fetch(signal))
}

/** A Next.js `searchParams` object as the URLSearchParams the screens read. */
export function toSearchParams(
  query: Readonly<Record<string, string | string[] | undefined>>,
): URLSearchParams {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) {
      params.append(name, item)
    }
  }
  return params
}

/**
 * A piece page: the listing its metadata already read (no second request), then its passport
 * (who checked it, condition, custody), as `usePiece` reads them.
 */
export function seedPiece(pieceId: string, listing: ListingDetailDto): PrefetchTask {
  return async (put, signal) => {
    put(pieceKeys.listing(pieceId), listing)
    const code = listing.piece.passport_code
    if (code) put(pieceKeys.passport(code), await getPassport(code, signal))
  }
}

/** What a server read found, so the page can answer 404 for a missing passport or text. */
export interface Found {
  missing: boolean
}

/**
 * A custody record (/verify/{code}): the passport, under the key `usePassportRecord` reads.
 * `found.missing` turns true when the API says there is no such passport.
 */
export function seedPassportRecord(code: string, found: Found): PrefetchTask {
  return async (put, signal) => {
    const passport = await getPassport(code, signal)
    if (!passport) found.missing = true
    put(verifyKeys.record(code), passport)
  }
}

/** /terms: the texts in force, as a visitor sees them (a member's list reloads in the browser). */
export const seedLegalTexts: PrefetchTask = async (put, signal) => {
  put(legalKeys.list(), await listLegalDocuments(signal))
}

/**
 * One legal text (/terms/{kind}), as a visitor sees it. `found.missing` turns true when the
 * kind is not published, so the page can answer 404.
 */
export function seedLegalText(kind: string, found: Found): PrefetchTask {
  return async (put, signal) => {
    try {
      put(legalKeys.document(kind), await getLegalDocument(kind, signal))
    } catch (error) {
      if (isApiError(error, 'not_found')) found.missing = true
      else throw error
    }
  }
}
