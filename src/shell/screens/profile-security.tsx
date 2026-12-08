'use client'

import { RequireSignIn } from '@/features/account'
import { SecurityPage } from '@/features/profile'
import { browserOnly } from '../browserOnly'

/** Members only (Figma 06/07): signed-out visitors are sent to sign in, then back here. */
export const SecurityScreen = browserOnly(() => (
  <RequireSignIn>
    <SecurityPage />
  </RequireSignIn>
))
