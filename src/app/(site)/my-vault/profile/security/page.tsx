import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SecurityScreen } from '@/shell/screens/profile-security'

export const metadata: Metadata = privateMetadata('Sign-in and security')

export default function Page() {
  return <SecurityScreen />
}
