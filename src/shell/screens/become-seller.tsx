'use client'

import { RequireSignIn } from '@/features/account'
import { BecomeSellerPage } from '@/features/roles'
import { browserOnly } from '../browserOnly'

/** Members only: signed-out visitors are sent to sign in, then back here. */
export const BecomeSellerScreen = browserOnly(() => (
  <RequireSignIn>
    <BecomeSellerPage />
  </RequireSignIn>
))
