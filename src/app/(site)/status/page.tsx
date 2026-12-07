import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { StatusScreen } from '@/shell/screens/status'

export const metadata: Metadata = pageMetadata({
  title: 'Service status',
  path: '/status',
})

export default function Page() {
  return <StatusScreen />
}
