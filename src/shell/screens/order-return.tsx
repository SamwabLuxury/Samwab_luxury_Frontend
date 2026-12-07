'use client'

import { RequireSignIn } from '@/features/account'
import { OrderReturnPage } from '@/features/my-vault'
import { browserOnly } from '../browserOnly'

/** Members only: signed-out visitors are sent to sign in, then back here. */
export const OrderReturnScreen = browserOnly(() => (
  <RequireSignIn>
    <OrderReturnPage />
  </RequireSignIn>
))
