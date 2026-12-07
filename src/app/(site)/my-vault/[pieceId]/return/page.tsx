import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { MyVaultReturnScreen } from '@/shell/screens/my-vault-return'

export const metadata: Metadata = privateMetadata('Ask for a return')

export default function Page() {
  return <MyVaultReturnScreen />
}
