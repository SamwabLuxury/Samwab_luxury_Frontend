import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { SellWithUsScreen } from '@/shell/screens/sell-with-us'

export const metadata: Metadata = pageMetadata({
  title: 'Sell with Samwab',
  description:
    'Sell a bag you own: photograph it at home, we check it and suggest a price, and you list it at your price.',
  path: '/sell-with-us',
})

export default function Page() {
  return <SellWithUsScreen />
}
