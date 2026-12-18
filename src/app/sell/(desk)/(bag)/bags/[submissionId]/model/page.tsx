import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagModelScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Is this your bag?')

export default function Page() {
  return <SellBagModelScreen />
}
