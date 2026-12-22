import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { MessagesScreen } from '@/shell/screens/messages'

export const metadata: Metadata = privateMetadata('Your offers')

export default function Page() {
  return <MessagesScreen />
}
