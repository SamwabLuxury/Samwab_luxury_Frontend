import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SignInScreen } from '@/shell/screens/sign-in'

export const metadata: Metadata = privateMetadata('Sign in')

export default function Page() {
  return <SignInScreen />
}
