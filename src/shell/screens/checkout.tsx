'use client'

import { RequireSignIn } from '@/features/account'
import { CheckoutPage } from '@/features/checkout'
import { browserOnly } from '../browserOnly'

/** Members only: signed-out visitors are sent to sign in, then back here. */
export const CheckoutScreen = browserOnly(() => (
  <RequireSignIn>
    <CheckoutPage />
  </RequireSignIn>
))
