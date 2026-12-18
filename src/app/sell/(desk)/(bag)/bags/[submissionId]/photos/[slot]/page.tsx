import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagShotScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Take a photo')

export default function Page() {
  return <SellBagShotScreen />
}
