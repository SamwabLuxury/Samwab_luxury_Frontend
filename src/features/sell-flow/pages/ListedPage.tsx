import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, Navigate, notFound, useParams, useSearchParams } from '@/shared/router'
import { buttonStyles } from '@/shared/ui'
import { SellBagFrame, StepHeading, monoLabel } from '../components/SellBagFrame'
import { StatusPill, linkStyle } from '../components/SellParts'
import { bagName, dollars, frontPhoto, stepFor } from '../lib/steps'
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
 * next. The bag tag and "authenticate now" in the Figma wait for their own builds.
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
        title={authenticated ? 'Live, and authenticated.' : 'Your bag is live.'}
        intro="This is how buyers see it."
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
            {status.listing_id ? (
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
    </SellBagFrame>
  )
}
