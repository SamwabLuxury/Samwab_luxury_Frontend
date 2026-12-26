import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellSaleScreen } from '@/shell/screens/seller-desk'

export const metadata: Metadata = privateMetadata('Ship it')

export default function Page() {
  return <SellSaleScreen />
}
