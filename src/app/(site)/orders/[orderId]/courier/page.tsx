import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { OrderCourierScreen } from '@/shell/screens/order-courier'

export const metadata: Metadata = privateMetadata('Book your courier')

export default function Page() {
  return <OrderCourierScreen />
}
