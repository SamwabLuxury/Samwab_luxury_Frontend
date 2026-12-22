import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { ConversationScreen } from '@/shell/screens/messages'

export const metadata: Metadata = privateMetadata('An offer')

export default function Page() {
  return <ConversationScreen />
}
