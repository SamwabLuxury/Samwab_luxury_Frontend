import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { EditProfileScreen } from '@/shell/screens/profile-edit'

export const metadata: Metadata = privateMetadata('Edit profile')

export default function Page() {
  return <EditProfileScreen />
}
