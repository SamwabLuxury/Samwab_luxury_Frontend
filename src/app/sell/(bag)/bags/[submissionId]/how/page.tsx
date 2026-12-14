import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagHowScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('How do you want to sell?')

export default function Page() {
  return <SellBagHowScreen />
}
