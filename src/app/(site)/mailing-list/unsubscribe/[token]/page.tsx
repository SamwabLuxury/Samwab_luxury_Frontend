import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { MailingListUnsubscribeScreen } from '@/shell/screens/mailing-list'

export const metadata: Metadata = privateMetadata('Leave the list')

export default function Page() {
  return <MailingListUnsubscribeScreen />
}
