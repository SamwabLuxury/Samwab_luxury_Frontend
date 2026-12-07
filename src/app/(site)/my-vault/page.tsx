import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { MyVaultScreen } from '@/shell/screens/my-vault'

export const metadata: Metadata = privateMetadata('My Vault')

export default function Page() {
  return <MyVaultScreen />
}
