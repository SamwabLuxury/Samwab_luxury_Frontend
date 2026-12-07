/**
 * Reads public API answers on the server, for metadata and the sitemap.
 *
 * Never blocks a page for long: the backend can be asleep (Render's free plan), so after a few
 * seconds the page goes out with the site's default title instead of waiting.
 */
const DEFAULT_API_ORIGIN = 'https://samwab-luxury-backnd.onrender.com'
const TIMEOUT_MS = 3_000

export const apiOrigin = () =>
  (process.env.SAMWAB_API_ORIGIN ?? DEFAULT_API_ORIGIN).replace(/\/+$/, '')

export const usesApi = () => process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'

export type ServerAnswer<T> =
  | { status: 'ok'; data: T }
  | { status: 'missing' }
  /** Slow, asleep or failing: use defaults, never a 404. */
  | { status: 'unavailable' }

export async function readApi<T>(path: string): Promise<ServerAnswer<T>> {
  try {
    const response = await fetch(`${apiOrigin()}${path}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (response.status === 404) return { status: 'missing' }
    if (!response.ok) return { status: 'unavailable' }
    return { status: 'ok', data: (await response.json()) as T }
  } catch {
    return { status: 'unavailable' }
  }
}
