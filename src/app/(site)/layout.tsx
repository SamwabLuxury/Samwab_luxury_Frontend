import type { ReactNode } from 'react'
import { collectSeed, seedDrops } from '@/server/prefetch'
import { QuerySeedProvider } from '@/shared/api/QuerySeed'
import { RootLayout } from '@/shell/screens/site-frame'

/**
 * Every site page: the frame (header with the next drop, footer, tab bar) is rendered on the
 * server with the drop schedule, so pages arrive whole.
 */
export default async function Layout({ children }: { children: ReactNode }) {
  const seed = await collectSeed([seedDrops])
  return (
    <QuerySeedProvider seed={seed}>
      <RootLayout>{children}</RootLayout>
    </QuerySeedProvider>
  )
}
