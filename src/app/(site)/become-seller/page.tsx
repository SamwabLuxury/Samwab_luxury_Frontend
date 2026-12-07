import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { BecomeSellerScreen } from '@/shell/screens/become-seller'

export const metadata: Metadata = privateMetadata('Sell with Samwab')

export default function Page() {
  return <BecomeSellerScreen />
}
