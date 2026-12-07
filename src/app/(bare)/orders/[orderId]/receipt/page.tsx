import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { ReceiptScreen } from '@/shell/screens/receipt'

export const metadata: Metadata = privateMetadata('Receipt')

export default function Page() {
  return <ReceiptScreen />
}
