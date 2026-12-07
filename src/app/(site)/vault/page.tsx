import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { VaultScreen } from '@/shell/screens/vault'

export const metadata: Metadata = pageMetadata({
  title: 'Keep a piece with us',
  description: 'How custody works at Vault 1: storage, insurance and selling from the vault.',
  path: '/vault',
})

export default function Page() {
  return <VaultScreen />
}
