import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { MailingListConfirmScreen } from '@/shell/screens/mailing-list'

export const metadata: Metadata = privateMetadata('Your place on the list')

export default function Page() {
  return <MailingListConfirmScreen />
}
