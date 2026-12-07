import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellConditionScreen } from '@/shell/screens/sell-condition'

export const metadata: Metadata = privateMetadata('Send a piece in')

export default function Page() {
  return <SellConditionScreen />
}
