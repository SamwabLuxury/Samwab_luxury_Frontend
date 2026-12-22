'use client'

import { RequireSignIn } from '@/features/account'
import { ConversationPage } from '@/features/offers'
import { browserOnly } from '../browserOnly'

/** An offer conversation (F33): members only, its buyer or seller (anyone else: not found). */
export const ConversationScreen = browserOnly(() => (
  <RequireSignIn>
    <ConversationPage />
  </RequireSignIn>
))
