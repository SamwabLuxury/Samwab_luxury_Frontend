import type { ReactNode } from 'react'
import { SellingDeskFrame } from '@/shell/screens/sell-frames'

export default function Layout({ children }: { children: ReactNode }) {
  return <SellingDeskFrame>{children}</SellingDeskFrame>
}
