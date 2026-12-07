import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellPhotographsScreen } from '@/shell/screens/sell-photographs'

export const metadata: Metadata = privateMetadata('Send a piece in')

export default function Page() {
  return <SellPhotographsScreen />
}
