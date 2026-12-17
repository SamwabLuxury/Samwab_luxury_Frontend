import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagPriceScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Your price')

export default function Page() {
  return <SellBagPriceScreen />
}
