import { useEffect, useState } from 'react'
import { useSession } from '@/features/account'
import { isApiError, useQuery } from '@/shared/api'
import type { SellStatus, Submission } from '../api/sellApi'
import { sellService } from './service'

/** How often a draft is read again while a photo or the bag is being checked. */
export const POLL_MS = 2_000
/** While LegitApp has her bag (authenticate first, F21). */
export const LEGITAPP_POLL_MS = 15_000

/** Counts visits to sell pages, so each visit reads the draft under its own key. */
let visits = 0

export interface SellDraftResult {
  submission: Submission | undefined
  status: SellStatus | undefined
  state: 'loading' | 'ready' | 'missing' | 'error'
  reload: () => void
}

/**
 * One draft: the submission and its status (slots, what's missing, the check's outcome). Read
 * again every two seconds while anything is being checked or her price is being worked out, so a
 * result appears by itself.
 *
 * Every step changes the draft and then opens the next page, so an answer kept from an earlier
 * visit may already be out of date: the draft is handed over only once this visit has read it.
 */
export function useSellDraft(id: string): SellDraftResult {
  const { user, status: session } = useSession()
  const ready = session === 'ready' && Boolean(user)
  // An answer kept from an earlier visit is never shown: this visit has a key of its own.
  const [visit] = useState(() => ++visits)
  const submission = useQuery(ready ? `sell:${id}:${visit}` : null, (signal) =>
    sellService.get(id, signal),
  )
  const status = useQuery(ready ? `sell-status:${id}:${visit}` : null, (signal) =>
    sellService.status(id, signal),
  )
  const fresh = submission.data !== undefined && status.data !== undefined

  const reloadSubmission = submission.retry
  const reloadStatus = status.retry
  const busy =
    status.data?.status === 'checking' ||
    status.data?.price?.status === 'pending' ||
    Boolean(status.data?.slots.some((slot) => slot.state === 'checking'))

  // F21: LegitApp takes hours, not seconds; while it has the bag, look now and then.
  const firstCheck = status.data?.authentication?.first_check?.status
  const withLegitApp = firstCheck === 'requested' || firstCheck === 'with_legitapp'
  const every = busy ? POLL_MS : withLegitApp ? LEGITAPP_POLL_MS : null

  useEffect(() => {
    if (every === null) return undefined
    const timer = window.setInterval(() => {
      reloadStatus()
      reloadSubmission()
    }, every)
    return () => window.clearInterval(timer)
  }, [every, reloadStatus, reloadSubmission])

  const reload = () => {
    reloadSubmission()
    reloadStatus()
  }
  const error = submission.error ?? status.error
  if (session === 'ready' && !user) {
    return { submission: undefined, status: undefined, state: 'missing', reload }
  }
  // A poll that fails after a good answer keeps the good answer on screen.
  if (fresh && submission.data && status.data) {
    return { submission: submission.data, status: status.data, state: 'ready', reload }
  }
  if (submission.status === 'error' || status.status === 'error') {
    const missing = isApiError(error) && (error.status === 404 || error.code === 'not_found')
    return {
      submission: undefined,
      status: undefined,
      state: missing ? 'missing' : 'error',
      reload,
    }
  }
  return { submission: undefined, status: undefined, state: 'loading', reload }
}
