import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { MyVaultVerifyScreen } from '@/shell/screens/my-vault-verify'

export const metadata: Metadata = privateMetadata('Verify it yourself')

export default function Page() {
  return <MyVaultVerifyScreen />
}
