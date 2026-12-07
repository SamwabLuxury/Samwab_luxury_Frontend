import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { VerifyScreen } from '@/shell/screens/verify'

export const metadata: Metadata = pageMetadata({
  title: 'Check any passport',
  description:
    'Type a passport number to see a piece’s record: its checks, its grade and where it has been.',
  path: '/verify',
})

export default function Page() {
  return <VerifyScreen />
}
