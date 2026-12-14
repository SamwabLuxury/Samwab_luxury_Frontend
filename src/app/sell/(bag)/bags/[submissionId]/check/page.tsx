import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagCheckScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('The check')

export default function Page() {
  return <SellBagCheckScreen />
}
