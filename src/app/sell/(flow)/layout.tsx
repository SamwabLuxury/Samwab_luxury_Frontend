import type { ReactNode } from 'react'
import { SellFlowLayout } from '@/shell/screens/sell-frames'

export default function Layout({ children }: { children: ReactNode }) {
  return <SellFlowLayout>{children}</SellFlowLayout>
}
