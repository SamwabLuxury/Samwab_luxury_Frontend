import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagAgreementScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('The agreement')

export default function Page() {
  return <SellBagAgreementScreen />
}
