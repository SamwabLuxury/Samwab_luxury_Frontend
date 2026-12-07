'use client'

import { RequireSignIn } from '@/features/account'
import { VaultPieceRecordPage } from '@/features/my-vault'
import { browserOnly } from '../browserOnly'

/** Members only: signed-out visitors are sent to sign in, then back here. */
export const MyVaultPieceScreen = browserOnly(() => (
  <RequireSignIn>
    <VaultPieceRecordPage />
  </RequireSignIn>
))
