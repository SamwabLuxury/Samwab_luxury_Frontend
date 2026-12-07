import { createContext } from 'react'

/** Answers the server already read for this page, by query key (see src/server/prefetch.ts). */
export type QuerySeed = Readonly<Record<string, unknown>>

export const SeedContext = createContext<QuerySeed>({})
