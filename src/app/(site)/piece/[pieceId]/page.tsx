import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/seo/JsonLd'
import { loadPieceSeo, pieceMetadata, pieceStructuredData } from '@/seo/piece'
import { PieceScreen } from '@/shell/screens/piece'

interface Props {
  params: Promise<{ pieceId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pieceId } = await params
  return pieceMetadata(pieceId, await loadPieceSeo(pieceId))
}

export default async function Page({ params }: Props) {
  const { pieceId } = await params
  const seo = await loadPieceSeo(pieceId)
  // A piece the API says does not exist answers 404, so it leaves search results.
  if (seo.status === 'missing') notFound()
  const data = pieceStructuredData(pieceId, seo)
  return (
    <>
      {data ? <JsonLd data={data} /> : null}
      <PieceScreen />
    </>
  )
}
