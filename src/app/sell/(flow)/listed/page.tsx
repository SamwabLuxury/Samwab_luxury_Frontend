import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellListedScreen } from '@/shell/screens/sell-listed'

export const metadata: Metadata = privateMetadata('Send a piece in')

export default function Page() {
  return <SellListedScreen />
}
