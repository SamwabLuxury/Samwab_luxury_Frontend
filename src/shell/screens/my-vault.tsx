'use client'

import { RequireSignIn } from '@/features/account'
import { MyVaultPage } from '@/features/my-vault'
import { browserOnly } from '../browserOnly'

/** Members only: signed-out visitors are sent to sign in, then back here. */
export const MyVaultScreen = browserOnly(() => (
  <RequireSignIn>
    <MyVaultPage />
  </RequireSignIn>
))
