import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { JoinListScreen } from '@/shell/screens/join-list'

export const metadata: Metadata = pageMetadata({
  title: 'Join the list',
  description: 'List members get 24 hours early on every drop. One email a week.',
  path: '/list',
})

export default function Page() {
  return <JoinListScreen />
}
