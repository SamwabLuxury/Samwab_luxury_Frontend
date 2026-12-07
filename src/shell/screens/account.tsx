'use client'

import { AccountPage, RequireSignIn } from '@/features/account'
import { browserOnly } from '../browserOnly'

/** Members only: signed-out visitors are sent to sign in, then back here. */
export const AccountScreen = browserOnly(() => (
  <RequireSignIn>
    <AccountPage />
  </RequireSignIn>
))
