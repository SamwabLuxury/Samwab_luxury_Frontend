import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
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

export default function Page() {
  return <CustodyRecordScreen />
}
