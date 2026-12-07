import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { AccountScreen } from '@/shell/screens/account'

export const metadata: Metadata = privateMetadata('Your account')

export default function Page() {
  return <AccountScreen />
}
