import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellPieceScreen } from '@/shell/screens/sell-piece'

export const metadata: Metadata = privateMetadata('Send a piece in')

export default function Page() {
  return <SellPieceScreen />
}
