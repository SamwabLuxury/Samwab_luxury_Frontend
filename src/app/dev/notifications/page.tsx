import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { privateMetadata } from '@/seo/site'
import { DevNotificationsScreen } from '@/shell/DevNotificationsScreen'

export const metadata: Metadata = privateMetadata('Message previews')

/** Development only: previews of every email and WhatsApp message. */
export default function Page() {
  if (process.env.NODE_ENV !== 'development') notFound()
  return <DevNotificationsScreen />
}
