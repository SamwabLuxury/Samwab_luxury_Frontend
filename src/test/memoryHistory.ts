/** An in-memory browser history for tests (the address bar, back and forward, state). */
import { act } from 'react'
import type { Location, NavigateOptions } from '@/shared/router'

export interface TestRouter {
  /** Mirrors the shape tests used before (React Router's router.state.location). */
  readonly state: { location: Location }
  /** Navigates from outside the app (a test), as a visitor typing an address would. */
  navigate: (to: string, options?: NavigateOptions) => Promise<void>
}

export interface MemoryHistory extends TestRouter {
  subscribe: (listener: () => void) => () => void
  /** Navigates from inside the app (links, redirects), already inside React's act. */
  go: (to: string, options?: NavigateOptions) => void
}

let keys = 0

function toLocation(to: string, from: Location | null, state: unknown): Location {
  const base = from ? `http://samwab.test${from.pathname}${from.search}` : 'http://samwab.test/'
  const url = new URL(to, base)
  keys += 1
  return {
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    state: state ?? null,
    key: `k${keys}`,
  }
}

export function createMemoryHistory(initialPath: string): MemoryHistory {
  const entries: Location[] = [toLocation(initialPath, null, null)]
  let index = 0
  const listeners = new Set<() => void>()

  const go = (to: string, options: NavigateOptions = {}) => {
    const next = toLocation(to, entries[index] ?? null, options.state)
    if (options.replace) entries[index] = next
    else {
      entries.splice(index + 1, entries.length, next)
      index += 1
    }
    for (const listener of listeners) listener()
  }

  return {
    get state() {
      return { location: entries[index] as Location }
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    go,
    navigate: async (to, options) => {
      act(() => go(to, options))
    },
  }
}
