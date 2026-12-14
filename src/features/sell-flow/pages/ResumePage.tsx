import { Navigate, notFound, useParams } from '@/shared/router'
import { stepFor } from '../lib/steps'
import { useSellDraft } from '../model/useSellDraft'
import { Waiting } from './PhotosPage'

/** Opens her bag where she left it: the desk's "Continue" links here. */
export function ResumePage() {
  const { submissionId = '' } = useParams()
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return <Waiting chapter={0} failed={draft.state === 'error'} retry={draft.reload} />
  }
  return <Navigate to={stepFor(draft.submission, draft.status)} replace />
}
