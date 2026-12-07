import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { CheckoutScreen } from '@/shell/screens/checkout'

export const metadata: Metadata = privateMetadata('Checkout')

export default function Page() {
  return <CheckoutScreen />
}
