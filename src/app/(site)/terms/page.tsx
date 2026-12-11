import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { collectSeed, seedLegalTexts } from '@/server/prefetch'
import { QuerySeedProvider } from '@/shared/api/QuerySeed'
import { TermsScreen } from '@/shell/screens/terms'

export const metadata: Metadata = pageMetadata({
  title: 'Terms and notices',
  description: 'Terms of sale, seller terms, the privacy notice and the cookie notice.',
  path: '/terms',
})

/** Rendered on the server with the texts in force, as a visitor sees them (F13). */
export default async function Page() {
  const seed = await collectSeed([seedLegalTexts])
  return (
    <QuerySeedProvider seed={seed}>
      <TermsScreen />
    </QuerySeedProvider>
  )
}
