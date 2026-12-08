'use client'

import { RequireSignIn } from '@/features/account'
import { EditProfilePage } from '@/features/profile'
import { browserOnly } from '../browserOnly'

/** Members only (Figma 06/07): signed-out visitors are sent to sign in, then back here. */
export const EditProfileScreen = browserOnly(() => (
  <RequireSignIn>
    <EditProfilePage />
  </RequireSignIn>
))
