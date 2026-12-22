'use client'

import { RequireSignIn } from '@/features/account'
import { ConversationPage, MessagesPage } from '@/features/offers'
import { browserOnly } from '../browserOnly'

/** An offer conversation (F33): members only, its buyer or seller (anyone else: not found). */
/** Every offer she's in (F35): members only. */
export const MessagesScreen = browserOnly(() => (
  <RequireSignIn>
    <MessagesPage />
  </RequireSignIn>
))

export const ConversationScreen = browserOnly(() => (
  <RequireSignIn>
    <ConversationPage />
  </RequireSignIn>
))
