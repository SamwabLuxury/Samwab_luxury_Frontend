import { ApiError, FALLBACK_DETAIL } from './errors'
import { noteServerDate } from './serverClock'

export type QueryValue = string | number | boolean | null | undefined
export type Query = Readonly<Record<string, QueryValue>>

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  query?: Query
  body?: unknown
  /** Extra headers, e.g. allauth's X-Password-Reset-Key. */
  headers?: Readonly<Record<string, string>>
  /** Required by POST /orders/: a new UUID per press of Pay, reused only to retry. */
  idempotencyKey?: string
  signal?: AbortSignal
  /**
   * Error statuses that are an answer, not a failure: their body is returned instead of thrown.
   * Login uses 401 to say "signed out" or "a step is still pending".
   */
  answerStatuses?: readonly number[]
}

const CSRF_COOKIE = 'csrftoken'
const CSRF_SETUP_PATH = '/_allauth/browser/v1/config'
const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

/**
 * Builds an API URL from a path and query, leaving out empty values.
 *
 * Always relative to this site: the browser never calls the backend's own address. In
 * development Vite forwards /api and /_allauth to it; on the live site the Cloudflare Worker
 * (worker/index.ts) does. That keeps the login and CSRF cookies first-party.
 */
export function apiUrl(path: string, query: Query = {}): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
  }
  const search = params.toString()
  return `${path}${search ? `?${search}` : ''}`
}

const onServer = () => typeof window === 'undefined'

/**
 * Empty in the browser (it calls this site, which forwards to the API). On the server, which
 * renders public pages with their data, the API's own address: there is no site to be relative to.
 */
function serverOrigin(): string {
  if (!onServer()) return ''
  return (process.env.SAMWAB_API_ORIGIN ?? 'https://api.samwabluxury.com').replace(/\/+$/, '')
}

function readCookie(name: string): string | undefined {
  return document.cookie
    .split('; ')
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1)
}

let csrfSetup: Promise<void> | undefined

/**
 * The API sets its CSRF cookie on its config call; ask once, the first time it's needed.
 * `refresh` asks again, after the API refused a change with `csrf_failed`.
 */
async function csrfToken(refresh = false): Promise<string | undefined> {
  if (refresh) csrfSetup = undefined
  if (refresh || !readCookie(CSRF_COOKIE)) {
    csrfSetup ??= fetch(apiUrl(CSRF_SETUP_PATH), { credentials: 'include' }).then(
      () => undefined,
      () => undefined,
    )
    await csrfSetup
  }
  return readCookie(CSRF_COOKIE)
}

/**
 * Calls the Samwab API: JSON in and out (or a FormData upload in), the session cookie on every request, the CSRF token on
 * every change (refreshed and retried once on `403 csrf_failed`). Failures throw `ApiError`;
 * 204 answers resolve to `undefined`.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  try {
    return await send<T>(path, options, false)
  } catch (error) {
    // A stale CSRF cookie (e.g. after signing in): fetch a fresh one and try once more.
    if (error instanceof ApiError && error.code === 'csrf_failed') {
      try {
        return await send<T>(path, options, true)
      } catch (again) {
        // Refused twice with a fresh token: the server's settings, not her session (D134), so
        // "refresh the page" would not help. Say it's on our side; the code stays for the logs.
        if (again instanceof ApiError && again.code === 'csrf_failed') {
          throw new ApiError({
            status: again.status,
            code: again.code,
            detail: FALLBACK_DETAIL,
            request_id: again.requestId,
          })
        }
        throw again
      }
    }
    throw error
  }
}

async function send<T>(path: string, options: RequestOptions, freshCsrf: boolean): Promise<T> {
  const method = options.method ?? 'GET'
  const headers = new Headers({ ...options.headers, Accept: 'application/json' })
  // A FormData body (a photo upload) sets its own multipart Content-Type, with the boundary.
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData
  if (options.body !== undefined && !isForm) headers.set('Content-Type', 'application/json')
  if (options.idempotencyKey) headers.set('Idempotency-Key', options.idempotencyKey)
  if (UNSAFE.has(method)) {
    const token = await csrfToken(freshCsrf)
    if (token) headers.set('X-CSRFToken', token)
  }

  let response: Response
  try {
    response = await fetch(`${serverOrigin()}${apiUrl(path, options.query)}`, {
      method,
      headers,
      // On the server (a public page rendered for a visitor) there are no cookies to send, and
      // Cloudflare's fetch refuses the option.
      ...(onServer() ? { cache: 'no-store' as const } : { credentials: 'include' as const }),
      body:
        options.body === undefined
          ? null
          : isForm
            ? (options.body as FormData)
            : JSON.stringify(options.body),
      signal: options.signal ?? null,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw ApiError.network()
  }

  noteServerDate(response.headers.get('Date'))

  if (!response.ok && !options.answerStatuses?.includes(response.status)) {
    throw await ApiError.fromResponse(response)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}
