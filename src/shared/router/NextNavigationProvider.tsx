'use client'

import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from 'next/navigation'
import { useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { NavigationProvider } from './components'
import { recallState, rememberState } from './historyState'
import type { NavigateOptions } from './types'

function readHash(): string {
  return typeof window === 'undefined' ? '' : window.location.hash
}

function subscribeToHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** Feeds the app's navigation API from Next.js's router. Mounted once, in the root layout. */
export function NextNavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useNextSearchParams()
  const nextParams = useNextParams()
  const search = searchParams.toString() ? `?${searchParams.toString()}` : ''

  // Next.js does not report the hash; read it from the browser (again on every render, so a
  // navigation that changes it is seen too).
  const hash = useSyncExternalStore(subscribeToHash, readHash, () => '')

  const params = useMemo(() => {
    const result: Record<string, string | undefined> = {}
    for (const [key, value] of Object.entries(nextParams ?? {})) {
      if (value === undefined) continue
      result[key] = Array.isArray(value) ? value.map(decode).join('/') : decode(value)
    }
    return result
  }, [nextParams])

  // Counts navigations, so `location.key` and `location.state` change even when the address doesn't.
  const [navigations, setNavigations] = useState(0)

  const navigate = useCallback(
    (to: string, options: NavigateOptions = {}) => {
      rememberState(to.split('#')[0] ?? to, options.state)
      setNavigations((count) => count + 1)
      const scroll = { scroll: !options.preventScrollReset }
      if (options.replace) router.replace(to, scroll)
      else router.push(to, scroll)
    },
    [router],
  )

  const value = useMemo(
    () => ({
      location: {
        pathname,
        search,
        hash,
        state: recallState(`${pathname}${search}`),
        key: `${pathname}${search}#${navigations}`,
      },
      params,
      navigate,
    }),
    [pathname, search, hash, params, navigate, navigations],
  )

  return <NavigationProvider value={value}>{children}</NavigationProvider>
}
