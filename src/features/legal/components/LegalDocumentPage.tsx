import { useState } from 'react'
import { useParams } from 'react-router'
import { useSession } from '@/features/account'
import { isApiError } from '@/shared/api'
import { routes } from '@/shared/config'
import { formatLongDate } from '@/shared/lib/date'
import { Button, Eyebrow, Section, TextLink } from '@/shared/ui'
import { legal, useLegalDocument } from '../model/legal'

/** One legal text in force, shown exactly as published, with "I accept" when she owes it. */
export function LegalDocumentPage() {
  const { kind = '' } = useParams()
  const { user, refresh } = useSession()
  const document = useLegalDocument(kind)
  const [accepting, setAccepting] = useState(false)
  const [problem, setProblem] = useState<string>()

  if (document.status === 'error' && isApiError(document.error, 'not_found')) {
    throw new Response('Not published yet', { status: 404 })
  }

  async function accept() {
    if (!document.data) return
    setAccepting(true)
    setProblem(undefined)
    try {
      await legal.accept(document.data)
      await refresh()
      document.retry()
    } catch (error) {
      // A newer version was published meanwhile: show it, and let her accept that one.
      if (isApiError(error, 'legal_document_not_current')) document.retry()
      setProblem(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setAccepting(false)
    }
  }

  const text = document.data
  return (
    <Section>
      <article className="mx-auto max-w-2xl">
        <TextLink to={routes.terms} className="text-[11px]">
          ← Terms and policies
        </TextLink>
        {text ? (
          <>
            <Eyebrow className="mt-6">
              Version {text.version} · In force since {formatLongDate(new Date(text.effective_at))}
            </Eyebrow>
            <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight">{text.title}</h1>
            <div className="mt-6 space-y-4 text-sm leading-relaxed whitespace-pre-line text-ink">
              {text.body.split(/\n\s*\n/).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            {user && text.accepted === false && (
              <div className="mt-8 border-t border-line pt-6">
                <Button onClick={() => void accept()} disabled={accepting}>
                  {accepting ? 'Saving…' : `I accept the ${text.title.toLowerCase()}`}
                </Button>
              </div>
            )}
            {user && text.accepted && (
              <p className="mt-8 border-t border-line pt-6 text-[11px] text-muted">
                You accepted this version.
              </p>
            )}
          </>
        ) : document.status === 'error' ? (
          <p role="alert" className="mt-6 text-sm text-danger">
            {isApiError(document.error) ? document.error.message : 'This text could not be loaded.'}{' '}
            <button type="button" onClick={document.retry} className="underline">
              Try again
            </button>
          </p>
        ) : (
          <p className="mt-6 text-sm text-muted">Loading…</p>
        )}
        {problem && (
          <p role="alert" className="mt-3 text-[11px] text-danger">
            {problem}
          </p>
        )}
      </article>
    </Section>
  )
}
