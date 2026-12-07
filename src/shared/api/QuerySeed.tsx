'use client'

import { useContext, type ReactNode } from 'react'
import { SeedContext, type QuerySeed } from './querySeedContext'

export type { QuerySeed } from './querySeedContext'

/**
 * Hands the server's answers to every `useQuery` below it, so a public page renders whole on the
 * server and the browser takes over without asking the API the same questions again. A seed
 * nested in another adds to it.
 */
export function QuerySeedProvider({ seed, children }: { seed: QuerySeed; children: ReactNode }) {
  const above = useContext(SeedContext)
  const merged = Object.keys(above).length === 0 ? seed : { ...above, ...seed }
  return <SeedContext.Provider value={merged}>{children}</SeedContext.Provider>
}
