import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagListedScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Your bag is live')

export default function Page() {
  return <SellBagListedScreen />
}
