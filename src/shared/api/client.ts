import { env } from '@/shared/config/env'
import { ApiError } from './errors'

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

/** Builds an API URL from a path and query, leaving out empty values. */
export function apiUrl(path: string, query: Query = {}): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
  }
  const search = params.toString()
  return `${env.apiBaseUrl}${path}${search ? `?${search}` : ''}`
}

function readCookie(name: string): string | undefined {
  return document.cookie
    .split('; ')
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1)
}

let csrfSetup: Promise<void> | undefined

/** The API sets its CSRF cookie on its config call; ask once, the first time it's needed. */
async function csrfToken(): Promise<string | undefined> {
  if (!readCookie(CSRF_COOKIE)) {
    csrfSetup ??= fetch(apiUrl(CSRF_SETUP_PATH), { credentials: 'include' }).then(
      () => undefined,
      () => undefined,
    )
    await csrfSetup
  }
  return readCookie(CSRF_COOKIE)
}

/**
 * Calls the Samwab API: JSON in and out, the session cookie on every request, the CSRF token on
 * every change. Failures throw `ApiError`; 204 answers resolve to `undefined`.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET'
  const headers = new Headers({ ...options.headers, Accept: 'application/json' })
  if (options.body !== undefined) headers.set('Content-Type', 'application/json')
  if (options.idempotencyKey) headers.set('Idempotency-Key', options.idempotencyKey)
  if (UNSAFE.has(method)) {
    const token = await csrfToken()
    if (token) headers.set('X-CSRFToken', token)
  }

  let response: Response
  try {
    response = await fetch(apiUrl(path, options.query), {
      method,
      headers,
      credentials: 'include',
      body: options.body === undefined ? null : JSON.stringify(options.body),
      signal: options.signal ?? null,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw ApiError.network()
  }

  if (!response.ok && !options.answerStatuses?.includes(response.status)) {
    throw await ApiError.fromResponse(response)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}
