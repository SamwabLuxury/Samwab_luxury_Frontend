'use client'

import type { ReactNode } from 'react'
import { RequireRole } from '@/features/account'
import { routes } from '@/shared/config'
import { BidRoomLayout } from '../layouts/BidRoomLayout'
import { browserFrame } from '../browserOnly'

/** The bid room, for members who have switched bidding on. */
export const BidRoomFrame = browserFrame(function BidRoom({ children }: { children: ReactNode }) {
  return (
    <RequireRole role="bidding" setUpAt={routes.becomeBidder}>
      <BidRoomLayout>{children}</BidRoomLayout>
    </RequireRole>
  )
})
