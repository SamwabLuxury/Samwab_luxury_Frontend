import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { BidRoomScreen } from '@/shell/screens/bid-room'

export const metadata: Metadata = privateMetadata('Bid room')

export default function Page() {
  return <BidRoomScreen />
}
