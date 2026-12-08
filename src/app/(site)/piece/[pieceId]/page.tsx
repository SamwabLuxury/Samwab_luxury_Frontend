import type { Metadata } from 'next'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/seo/JsonLd'
import { loadPieceSeo, pieceMetadata, pieceStructuredData } from '@/seo/piece'
import { collectSeed, seedPiece } from '@/server/prefetch'
import { QuerySeedProvider } from '@/shared/api/QuerySeed'
import { PieceScreen } from '@/shell/screens/piece'

// One read of the listing per request, shared by the metadata and the page.
const loadSeo = cache(loadPieceSeo)

interface Props {
  params: Promise<{ pieceId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pieceId } = await params
  return pieceMetadata(pieceId, await loadSeo(pieceId))
}

/**
 * Rendered on the server with the piece in it (F4): its listing (read once, for the metadata
 * too) and its passport. If the API is slow, the page goes out with its loading state.
 */
export default async function Page({ params }: Props) {
  const { pieceId } = await params
  const seo = await loadSeo(pieceId)
  // A piece the API says does not exist answers 404, so it leaves search results.
  if (seo.status === 'missing') notFound()
  const data = pieceStructuredData(pieceId, seo)
  const seed =
    seo.status === 'ok' && seo.listing ? await collectSeed([seedPiece(pieceId, seo.listing)]) : {}
  return (
    <>
      {data ? <JsonLd data={data} /> : null}
      <QuerySeedProvider seed={seed}>
        <PieceScreen />
      </QuerySeedProvider>
    </>
  )
}
