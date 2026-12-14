import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellNewBagScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Sell a bag')

export default function Page() {
  return <SellNewBagScreen />
}
