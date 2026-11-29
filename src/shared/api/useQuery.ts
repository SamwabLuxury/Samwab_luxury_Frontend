import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export type QueryResult<T> =
  | { status: 'loading'; data: undefined; error: null; retry: () => void }
  | { status: 'success'; data: T; error: null; retry: () => void }
  | { status: 'error'; data: T | undefined; error: unknown; retry: () => void }

/** Last good answer per key, so going back to a page shows it at once while it refreshes. */
const cache = new Map<string, unknown>()

interface Settled<T> {
  key: string
  data: T | undefined
  error: unknown
}

/**
 * Loads data for a key and keeps it fresh: cached data shows straight away, the request runs
 * again whenever the key changes, and a newer key cancels an older request. Pass `null` as the
 * key to wait (for example until a filter is known).
 */
export function useQuery<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>,
): QueryResult<T> {
  const fetcherRef = useRef(fetcher)
  useLayoutEffect(() => {
    fetcherRef.current = fetcher
  })

  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => setAttempt((count) => count + 1), [])

  // Each retry is a new request for the same key.
  const requestId = key === null ? null : `${attempt}:${key}`

  useEffect(() => {
    if (requestId === null) return undefined
    const requestKey = requestId.slice(requestId.indexOf(':') + 1)
    const controller = new AbortController()
    fetcherRef.current(controller.signal).then(
      (data) => {
        cache.set(requestKey, data)
        setSettled({ key: requestKey, data, error: null })
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        setSettled({ key: requestKey, data: cache.get(requestKey) as T | undefined, error })
      },
    )
    return () => controller.abort()
  }, [requestId])

  const current = settled?.key === key ? settled : null
  const data = (current ? current.data : key === null ? undefined : cache.get(key)) as T | undefined

  if (current?.error) return { status: 'error', data, error: current.error, retry }
  if (data !== undefined) return { status: 'success', data, error: null, retry }
  return { status: 'loading', data: undefined, error: null, retry }
}

/** Forgets cached answers, e.g. after signing out. */
export function clearQueryCache() {
  cache.clear()
}
