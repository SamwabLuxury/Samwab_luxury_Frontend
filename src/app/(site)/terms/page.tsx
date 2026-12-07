import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { TermsScreen } from '@/shell/screens/terms'

export const metadata: Metadata = pageMetadata({
  title: 'Terms and notices',
  description: 'Terms of sale, seller terms, the privacy notice and the cookie notice.',
  path: '/terms',
})

export default function Page() {
  return <TermsScreen />
}
