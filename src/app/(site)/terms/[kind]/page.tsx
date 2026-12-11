import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { pageMetadata } from '@/seo/site'
import { collectSeed, seedLegalText, type Found } from '@/server/prefetch'
import { QuerySeedProvider } from '@/shared/api/QuerySeed'
import { LegalDocumentScreen } from '@/shell/screens/legal-document'

interface Props {
  params: Promise<{ kind: string }>
}

/** "privacy_policy" → "Privacy policy". */
const titleOf = (kind: string) => {
  const words = kind.replace(/[_-]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params
  return pageMetadata({ title: titleOf(kind), path: `/terms/${kind}` })
}

/** Rendered on the server with the text in it (F13); a kind not published answers 404. */
export default async function Page({ params }: Props) {
  const { kind } = await params
  const found: Found = { missing: false }
  const seed = await collectSeed([seedLegalText(kind, found)])
  if (found.missing) notFound()
  return (
    <QuerySeedProvider seed={seed}>
      <LegalDocumentScreen />
    </QuerySeedProvider>
  )
}
