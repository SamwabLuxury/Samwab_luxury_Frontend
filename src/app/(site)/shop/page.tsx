import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { ShopScreen } from '@/shell/screens/shop'

export const metadata: Metadata = pageMetadata({
  title: 'The vault, every piece',
  description:
    'Every piece in the vault: authenticated by LegitApp, graded, passported and kept insured. Prices in USD.',
  path: '/shop',
})

export default function Page() {
  return <ShopScreen />
}
