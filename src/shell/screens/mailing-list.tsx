'use client'

import { MailingListLinkPage } from '@/features/newsletter'
import { browserOnly } from '../browserOnly'

export const MailingListConfirmScreen = browserOnly(function MailingListConfirm() {
  return <MailingListLinkPage action="confirm" />
})

export const MailingListUnsubscribeScreen = browserOnly(function MailingListUnsubscribe() {
  return <MailingListLinkPage action="unsubscribe" />
})
