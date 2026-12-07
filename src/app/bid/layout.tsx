import type { ReactNode } from 'react'
import { BidRoomFrame } from '@/shell/screens/bid-frame'

export default function Layout({ children }: { children: ReactNode }) {
  return <BidRoomFrame>{children}</BidRoomFrame>
}
