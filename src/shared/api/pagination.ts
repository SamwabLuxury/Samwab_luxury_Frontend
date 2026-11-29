import { apiRequest, type Query } from './client'

/** A page of a list: follow `next` for more; it is null on the last page. */
export interface Paginated<T> {
  next: string | null
  previous: string | null
  results: T[]
  /** Only on the shop list: how many match across every page. */
  count?: number
}

/** The largest page the API serves. */
export const MAX_PAGE_SIZE = 100

/** The cursor to send for the page a `next`/`previous` link points to. */
export function cursorOf(link: string | null): string | undefined {
  if (!link) return undefined
  return new URL(link, 'http://placeholder').searchParams.get('cursor') ?? undefined
}

/**
 * Reads up to `limit` items of a list, following cursors page by page.
 * The API has no page numbers, so "show more" asks for a longer prefix of the list.
 */
export async function fetchUpTo<T>(
  path: string,
  query: Query,
  limit: number,
  signal?: AbortSignal,
): Promise<{ items: T[]; count: number | undefined; hasMore: boolean }> {
  const items: T[] = []
  let cursor: string | undefined
  let count: number | undefined

  for (;;) {
    const page = await apiRequest<Paginated<T>>(path, {
      query: { ...query, cursor, page_size: Math.min(MAX_PAGE_SIZE, limit - items.length) },
      ...(signal ? { signal } : {}),
    })
    items.push(...page.results)
    count ??= page.count
    cursor = cursorOf(page.next)
    if (!cursor || items.length >= limit) return { items, count, hasMore: Boolean(cursor) }
  }
}
