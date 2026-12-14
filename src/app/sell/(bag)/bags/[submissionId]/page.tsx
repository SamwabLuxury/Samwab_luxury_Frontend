import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Your bag')

export default function Page() {
  return <SellBagScreen />
}
