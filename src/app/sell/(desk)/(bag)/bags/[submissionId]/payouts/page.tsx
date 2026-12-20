import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagPayoutsScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Set up payouts')

export default function Page() {
  return <SellBagPayoutsScreen />
}
