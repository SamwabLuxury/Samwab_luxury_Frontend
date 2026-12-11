import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { journalArticles } from '@/features/site'
import { pageMetadata } from '@/seo/site'
import { paths } from '@/shared/config'
import { JournalIndexScreen } from '@/shell/screens/journal-index'

export const metadata: Metadata = pageMetadata({
  title: 'Journal',
  path: '/journal',
})

/** /journal opens the latest article until there are enough for an index; the server redirects. */
export default function Page() {
  const latest = journalArticles[0]
  if (latest) redirect(paths.journalArticle(latest.slug))
  return <JournalIndexScreen />
}
