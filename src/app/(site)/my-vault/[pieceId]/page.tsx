import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { MyVaultPieceScreen } from '@/shell/screens/my-vault-piece'

export const metadata: Metadata = privateMetadata('My Vault')

export default function Page() {
  return <MyVaultPieceScreen />
}
