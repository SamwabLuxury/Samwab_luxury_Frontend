import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellerDeskScreen } from '@/shell/screens/seller-desk'

export const metadata: Metadata = privateMetadata('Seller desk')

export default function Page() {
  return <SellerDeskScreen />
}
