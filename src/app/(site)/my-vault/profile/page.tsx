import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { ProfileScreen } from '@/shell/screens/profile'

export const metadata: Metadata = privateMetadata('Your profile')

export default function Page() {
  return <ProfileScreen />
}
