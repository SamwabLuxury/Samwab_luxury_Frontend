import type { Metadata } from 'next'
import { DEFAULT_TITLE, pageMetadata } from '@/seo/site'
import { collectSeed, seedVaultTiles } from '@/server/prefetch'
import { QuerySeedProvider } from '@/shared/api/QuerySeed'
import { HomeScreen } from '@/shell/screens/home'

export const metadata: Metadata = {
  ...pageMetadata({ title: DEFAULT_TITLE, path: '/' }),
  title: { absolute: DEFAULT_TITLE },
}

/** Rendered on the server with the vault's categories; the drops come with the site layout. */
export default async function Page() {
  const seed = await collectSeed([seedVaultTiles])
  return (
    <QuerySeedProvider seed={seed}>
      <HomeScreen />
    </QuerySeedProvider>
  )
}
