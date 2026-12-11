import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { pageMetadata } from '@/seo/site'
import { collectSeed, seedPassportRecord, type Found } from '@/server/prefetch'
import { QuerySeedProvider } from '@/shared/api/QuerySeed'
import { CustodyRecordScreen } from '@/shell/screens/custody-record'

interface Props {
  params: Promise<{ pieceId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pieceId } = await params
  return pageMetadata({
    title: 'Custody record',
    description:
      'A piece’s passport: its checks, its grade and where it has been, as Samwab recorded them.',
    path: `/verify/${pieceId}`,
  })
}

/**
 * Rendered on the server with the passport in it (F13). A passport the API says does not exist
 * answers 404; if the API is slow, the page goes out with its loading state.
 */
export default async function Page({ params }: Props) {
  const { pieceId } = await params
  const found: Found = { missing: false }
  const seed = await collectSeed([seedPassportRecord(pieceId, found)])
  if (found.missing) notFound()
  return (
    <QuerySeedProvider seed={seed}>
      <CustodyRecordScreen />
    </QuerySeedProvider>
  )
}
