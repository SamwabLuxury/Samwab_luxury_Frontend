import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { JournalIndexScreen } from '@/shell/screens/journal-index'

export const metadata: Metadata = pageMetadata({
  title: 'Journal',
  path: '/journal',
})

export default function Page() {
  return <JournalIndexScreen />
}
