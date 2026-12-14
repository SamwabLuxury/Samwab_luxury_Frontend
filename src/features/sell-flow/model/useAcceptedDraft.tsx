import type { ReactElement } from 'react'
import { Navigate, notFound, useParams } from '@/shared/router'
import type { SellStatus, Submission } from '../api/sellApi'
import { stepFor } from '../lib/steps'
import { Waiting } from '../pages/PhotosPage'
import { useSellDraft } from './useSellDraft'

/** Opens the pages of chapter V and VI only for a bag that passed and isn't listed yet. */
type Accepted =
  | { page: ReactElement; submission?: undefined; status?: undefined }
  | { page?: undefined; submission: Submission; status: SellStatus }

export function useAcceptedDraft(chapter: 4 | 5): Accepted {
  const { submissionId = '' } = useParams()
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return {
      page: <Waiting chapter={chapter} failed={draft.state === 'error'} retry={draft.reload} />,
    }
  }
  if (draft.status.status !== 'accepted') {
    return { page: <Navigate to={stepFor(draft.submission, draft.status)} replace /> }
  }
  return { submission: draft.submission, status: draft.status }
}
