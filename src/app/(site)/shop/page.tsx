import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { collectSeed, seedVault, toSearchParams } from '@/server/prefetch'
import { QuerySeedProvider } from '@/shared/api/QuerySeed'
import { ShopScreen } from '@/shell/screens/shop'

export const metadata: Metadata = pageMetadata({
  title: 'The vault, every piece',
  description:
    'Every piece in the vault: authenticated by LegitApp, graded, passported and kept insured. Prices in USD.',
  path: '/shop',
})

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** Rendered on the server with the vault's first pieces for this address; the drops come with the site layout. */
export default async function Page({ searchParams }: PageProps) {
  const seed = await collectSeed([seedVault(toSearchParams(await searchParams))])
  return (
    <QuerySeedProvider seed={seed}>
      <ShopScreen />
    </QuerySeedProvider>
  )
}
