import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagAuthenticateScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('How should it be authenticated?')

export default function Page() {
  return <SellBagAuthenticateScreen />
}
