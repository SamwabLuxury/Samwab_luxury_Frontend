import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagDetailsScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('About the bag')

export default function Page() {
  return <SellBagDetailsScreen />
}
