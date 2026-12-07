import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellPriceScreen } from '@/shell/screens/sell-price'

export const metadata: Metadata = privateMetadata('Send a piece in')

export default function Page() {
  return <SellPriceScreen />
}
