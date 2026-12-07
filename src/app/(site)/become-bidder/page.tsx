import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { BecomeBidderScreen } from '@/shell/screens/become-bidder'

export const metadata: Metadata = privateMetadata('Bid in drops')

export default function Page() {
  return <BecomeBidderScreen />
}
