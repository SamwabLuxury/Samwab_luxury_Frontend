import { useState } from 'react'
import { isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, Navigate, notFound, useParams, useSearchParams } from '@/shared/router'
import { Button, buttonStyles } from '@/shared/ui'
import type { SellStatus } from '../api/sellApi'
import { SellBagFrame, StepHeading, monoLabel } from '../components/SellBagFrame'
import { StatusPill, linkStyle } from '../components/SellParts'
import { bagName, dollars, frontPhoto, stepFor } from '../lib/steps'
import { sellService } from '../model/service'
import { useSellDraft } from '../model/useSellDraft'
import { Waiting } from './PhotosPage'

const NEXT = [
  {
    title: 'Wait for a buyer',
    body: 'We email you as soon as someone makes an offer.',
  },
  {
    title: 'Ship within 3 working days',
    body: 'With any courier you book. Declare the bag’s full value.',
  },
] as const

/**
 * S15 "Your bag is live." (or "Live, and authenticated." once LegitApp passed it first, F21).
 * Her listing as buyers see it, and what happens
 * next. "Authenticate now" (F31, backend E64) sends her live bag to LegitApp; the bag tag in the
 * Figma waits for the tag's design.
 */
export function ListedPage() {
  const { submissionId = '' } = useParams()
  const [search] = useSearchParams()
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return <Waiting chapter={5} failed={draft.state === 'error'} retry={draft.reload} />
  }
  const { submission, status } = draft
  if (status.status !== 'listed') return <Navigate to={stepFor(submission, status)} replace />
  const ask = Number(search.get('ask'))
  // S15.2 (E55, F21): LegitApp passed it before it went live.
  const authenticated = status.authentication?.first_check?.status === 'passed'
  // E77: a price far under our range waits for staff before buyers see it.
  const held = status.listing_held === true
  const photo = frontPhoto(status)
  const title = bagName(submission)

  return (
    <SellBagFrame
      chapter={5}
      complete
      actions={
        <>
          <Link
            to={routes.sell}
            className={buttonStyles({ className: 'h-12 flex-1 px-6 lg:flex-none' })}
          >
            Go to your desk
          </Link>
          <Link to={routes.sellNew} className={linkStyle}>
            Sell another bag
          </Link>
        </>
      }
    >
      <StepHeading
        label="Listed · today"
        title={
          held
            ? 'We’re checking your price.'
            : authenticated
              ? 'Live, and authenticated.'
              : 'Your bag is live.'
        }
        intro={
          held
            ? (status.listing_held_message ??
              'We’re checking your price before buyers see your bag. We’ll email you when it’s live.')
            : 'This is how buyers see it.'
        }
      />
      <div className="mt-7 grid gap-7 md:grid-cols-[280px_minmax(0,1fr)] md:gap-8">
        <div>
          {photo ? (
            <img src={photo} alt={`Your ${title}`} className="aspect-[5/6] w-full object-cover" />
          ) : (
            <span aria-hidden className="block aspect-[5/6] w-full bg-sand" />
          )}
          <div className="mt-3">
            <StatusPill>
              {authenticated ? 'Authenticated by LegitApp' : 'Authenticated before it ships'}
            </StatusPill>
          </div>
          <p className="mt-3 font-serif text-[22px] leading-snug text-ink">
            {status.listing_id && !held ? (
              <Link
                to={paths.piece(status.listing_id)}
                className="hover:underline hover:underline-offset-4"
              >
                {title}
              </Link>
            ) : (
              title
            )}
          </p>
          {Number.isInteger(ask) && ask > 0 && (
            <p className="mt-2 text-[17px] text-ink">{dollars(ask)} USD</p>
          )}
        </div>
        <section aria-labelledby="what-next">
          <h2
            id="what-next"
            className={cn(monoLabel, 'border-b border-ink/30 pb-1.5 tracking-[0.08em] text-ink/80')}
          >
            What happens next
          </h2>
          <ol>
            {NEXT.map((step) => (
              <li key={step.title} className="border-b border-line py-3.5">
                <p className="text-[16px] text-ink md:text-[15px]">{step.title}</p>
                <p className="mt-1 text-[14px] text-ink/80 md:text-[13px]">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
      {!held && <AuthenticateNow status={status} onSent={draft.reload} />}
    </SellBagFrame>
  )
}

/**
 * S15 "Authenticate now" (E64): her bag listed to be authenticated before shipping may go to
 * LegitApp now. It stays on sale meanwhile; a pass shows "Authenticated by LegitApp" here and to
 * buyers. The Figma's "Free unless it doesn't pass" is left out: nothing is charged.
 */
function AuthenticateNow({ status, onSent }: { status: SellStatus; onSent: () => void }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const auth = status.authentication
  const check = auth?.first_check
  const waiting = check?.status === 'requested' || check?.status === 'with_legitapp'
  if (!auth?.can_authenticate_now && !waiting) return null

  async function send() {
    setBusy(true)
    setProblem(null)
    try {
      await sellService.authenticateNow(status.id)
      onSent()
    } catch (error) {
      setProblem(
        isApiError(error)
          ? error.message
          : 'We couldn’t send it. Check your connection and try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-labelledby="authenticate-now" className="mt-9 bg-sand/70 p-5 md:p-6">
      <h2 id="authenticate-now" className="text-[16px] text-ink">
        {waiting
          ? 'Your bag is with LegitApp.'
          : 'Authenticate now to show the Authenticated badge.'}
      </h2>
      <p className="mt-2 max-w-[60ch] text-[14px] text-ink/80">
        {waiting
          ? `${check.message} It stays on sale meanwhile.`
          : 'Buyers see it before they buy, so it sells faster. It stays on sale while LegitApp checks it.'}
      </p>
      {problem && (
        <p role="alert" className="mt-3 text-[14px] text-danger">
          {problem}
        </p>
      )}
      {!waiting && (
        <Button
          variant="outline"
          className="mt-5 h-12 w-full px-6 sm:w-auto"
          disabled={busy}
          onClick={() => void send()}
        >
          {busy ? 'Sending…' : 'Authenticate now'}
        </Button>
      )}
    </section>
  )
}
