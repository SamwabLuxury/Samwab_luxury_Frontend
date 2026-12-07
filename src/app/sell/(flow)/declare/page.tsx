import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellDeclareScreen } from '@/shell/screens/sell-declare'

export const metadata: Metadata = privateMetadata('Send a piece in')

export default function Page() {
  return <SellDeclareScreen />
}
