import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { OrderScreen } from '@/shell/screens/order'

export const metadata: Metadata = privateMetadata('Your order')

export default function Page() {
  return <OrderScreen />
}
