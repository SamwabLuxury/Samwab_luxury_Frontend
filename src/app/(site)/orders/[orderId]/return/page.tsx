import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { OrderReturnScreen } from '@/shell/screens/order-return'

export const metadata: Metadata = privateMetadata('Ask for a return')

export default function Page() {
  return <OrderReturnScreen />
}
