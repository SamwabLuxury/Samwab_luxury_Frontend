'use client'

import { RequireSignIn } from '@/features/account'
import { BecomeBidderPage } from '@/features/roles'
import { browserOnly } from '../browserOnly'

/** Members only: signed-out visitors are sent to sign in, then back here. */
export const BecomeBidderScreen = browserOnly(() => (
  <RequireSignIn>
    <BecomeBidderPage />
  </RequireSignIn>
))
