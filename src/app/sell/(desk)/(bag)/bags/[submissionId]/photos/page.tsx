import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagPhotosScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Your photos')

export default function Page() {
  return <SellBagPhotosScreen />
}
