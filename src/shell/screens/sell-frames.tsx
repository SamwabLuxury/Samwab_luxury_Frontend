'use client'

import type { ReactNode } from 'react'
import { RequireRole } from '@/features/account'
import { routes } from '@/shared/config'
import { SellingDeskLayout } from '../layouts/SellingDeskLayout'
import { browserFrame } from '../browserOnly'

/** The selling desk, for members who have switched selling on; visitors see Sell with us. */
export const SellingDeskFrame = browserFrame(function SellingDesk({
  children,
}: {
  children: ReactNode
}) {
  return (
    <RequireRole role="selling" setUpAt={routes.becomeSeller} signedOutAt={routes.sellWithUs}>
      <SellingDeskLayout>{children}</SellingDeskLayout>
    </RequireRole>
  )
})
