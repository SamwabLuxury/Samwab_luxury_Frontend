'use client'

import { RequireSignIn } from '@/features/account'
import { MyVaultPage, MyVaultPreview } from '@/features/my-vault'
import { browserOnly } from '../browserOnly'

/** Members see their vault; a visitor sees what it holds, and signs in only if she chooses. */
export const MyVaultScreen = browserOnly(() => (
  <RequireSignIn preview={<MyVaultPreview />}>
    <MyVaultPage />
  </RequireSignIn>
))
