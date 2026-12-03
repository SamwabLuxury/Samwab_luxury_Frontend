import { useState } from 'react'
import { useSession } from '@/features/account'
import { isApiError } from '@/shared/api'
import { paths } from '@/shared/config'
import { Button, Container, TextLink } from '@/shared/ui'
import { acceptAll, pendingDocuments, useLegalDocuments } from '../model/legal'

/**
 * The terms screen, as a band over every page, while the API says she owes it
 * (`next_steps` holds `accept_terms`: new terms were published, or she signed up without them).
 */
export function AcceptTermsBanner() {
  const { user, refresh } = useSession()
  const owesTerms = user?.nextSteps?.includes('accept_terms') ?? false
  const documents = useLegalDocuments()
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string>()

  const pending = pendingDocuments(documents.data)
  if (!owesTerms || pending.length === 0) return null

  async function accept() {
    setSaving(true)
    setProblem(undefined)
    try {
      await acceptAll(pending)
      await refresh()
      documents.retry()
    } catch (error) {
      // A newer version was published while she read: reload the list so she accepts that.
      documents.retry()
      setProblem(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div role="region" aria-label="Updated terms" className="border-b border-line bg-sand">
      <Container className="flex flex-wrap items-center justify-between gap-3 py-3 text-[11px]">
        <p className="text-ink">
          We’ve updated our terms. Please read and accept:{' '}
          {pending.map((document, index) => (
            <span key={document.kind}>
              {index > 0 && ', '}
              <TextLink to={paths.legalDocument(document.kind)} className="text-[11px]">
                {document.title}
              </TextLink>
            </span>
          ))}
          .
        </p>
        <Button size="sm" onClick={() => void accept()} disabled={saving}>
          {saving ? 'Saving…' : 'I accept'}
        </Button>
        {problem && (
          <p role="alert" className="w-full text-danger">
            {problem}
          </p>
        )}
      </Container>
    </div>
  )
}
