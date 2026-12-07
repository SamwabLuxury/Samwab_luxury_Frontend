import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { BagScreen } from '@/shell/screens/bag'

export const metadata: Metadata = privateMetadata('Your bag')

export default function Page() {
  return <BagScreen />
}
