import { useState } from 'react'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, Navigate, notFound, useParams } from '@/shared/router'
import { buttonStyles } from '@/shared/ui'
import type { SellStatus, Submission } from '../api/sellApi'
import { SellBagFrame, StepHeading, chapterLabel, monoLabel } from '../components/SellBagFrame'
import {
  BagStrip,
  Findings,
  StatusPill,
  Stages,
  bodyText,
  linkStyle,
  type Stage,
} from '../components/SellParts'
import { inWords, slotNumber } from '../lib/photos'
import { stepFor } from '../lib/steps'
import { useSellDraft } from '../model/useSellDraft'
import { Waiting } from './PhotosPage'

/** After this long, "Checking the details" says it is having a second look (S9.2). */
const SECOND_LOOK_MS = 10 * 60_000

const primary = buttonStyles({ className: 'h-12 flex-1 px-6 lg:flex-none' })
const secondary = buttonStyles({ variant: 'outline', className: 'h-12 flex-1 px-6 lg:flex-none' })

/** "14:02": the time on her own clock, as the Figma writes it. */
function clock(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Chapter IV: the check in progress (S9) and its result (S10): passed, with a specialist (60
 * minutes), more photos (named), or can't accept (never which detail). The page reads the bag
 * again every two seconds while the check runs, so the result appears by itself.
 */
export function CheckPage() {
  const { submissionId = '' } = useParams()
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return <Waiting chapter={3} failed={draft.state === 'error'} retry={draft.reload} />
  }
  const { submission, status } = draft
  const decision = status.outcome?.decision
  const here =
    (status.status === 'checking' &&
      status.identification !== null &&
      !status.identification.needs_confirmation) ||
    ['in_review', 'accepted', 'declined'].includes(status.status) ||
    decision === 'more_photos_needed'
  if (!here) return <Navigate to={stepFor(submission, status)} replace />

  if (status.status === 'checking') return <Checking submission={submission} status={status} />
  if (decision === 'in_review') return <InReview submission={submission} status={status} />
  if (decision === 'more_photos_needed')
    return <MorePhotos submission={submission} status={status} />
  if (decision === 'declined') return <Declined submission={submission} status={status} />
  return <Passed submission={submission} status={status} />
}

interface Props {
  submission: Submission
  status: SellStatus
}

function photosReceived(status: SellStatus): string {
  const taken = status.slots.filter((slot) => slot.photo !== null).length
  return `${taken} of ${status.slots.length}`
}

function Checking({ submission, status }: Props) {
  const [now] = useState(() => Date.now())
  const started = clock(submission.submitted_at)
  const late =
    submission.submitted_at !== null && now - Date.parse(submission.submitted_at) > SECOND_LOOK_MS
  const stages: Stage[] = [
    {
      title: 'Photos received',
      note: `${photosReceived(status)} · today, ${started}`,
      state: 'done',
    },
    {
      title: 'Checking the details',
      note: `Started ${started}${late ? ' · a second look' : ''}`,
      state: 'now',
    },
    { title: 'Your result', note: 'By email and here', state: 'to-come' },
  ]
  return (
    <SellBagFrame
      chapter={3}
      actions={
        <Link to={routes.sell} className={secondary}>
          Go to your desk
        </Link>
      }
    >
      <StepHeading
        label={chapterLabel(3)}
        title="We’re checking your bag."
        intro="Our team compares your photos with the details we know for this model. It usually takes a few minutes. You can leave; we’ll email you."
      />
      <BagStrip submission={submission} status={status} />
      <div aria-live="polite">
        <Stages stages={stages} />
      </div>
    </SellBagFrame>
  )
}

function InReview({ submission, status }: Props) {
  const minutes = status.outcome?.answer_within_minutes ?? 60
  const sent = submission.submitted_at ? Date.parse(submission.submitted_at) : NaN
  const by = new Date(sent + minutes * 60_000)
  const [now] = useState(() => Date.now())
  const answerBy =
    Number.isFinite(sent) && by.getTime() > now
      ? `Answer by ${clock(by.toISOString())} today`
      : `Answer within ${minutes} minutes`
  return (
    <SellBagFrame
      chapter={3}
      actions={
        <Link to={routes.sell} className={secondary}>
          Go to your desk
        </Link>
      }
    >
      <StepHeading
        badge={<StatusPill>In review</StatusPill>}
        label={chapterLabel(3)}
        title="A specialist is taking a look."
        intro={`Some bags need a person as well as our check. You’ll have an answer within ${minutes} minutes. There’s nothing for you to do.`}
      />
      <BagStrip submission={submission} status={status} />
      <Stages
        stages={[
          { title: 'Photos received', note: photosReceived(status), state: 'done' },
          { title: 'Our check', note: 'Done', state: 'done' },
          { title: 'Specialist review', note: answerBy, state: 'now' },
        ]}
      />
    </SellBagFrame>
  )
}

function Passed({ submission, status }: Props) {
  const outcome = status.outcome
  // S10.5 (E55, F21): the most copied designs go to LegitApp before they're listed.
  const first = status.authentication?.required ? status.authentication : null
  return (
    <SellBagFrame
      chapter={3}
      actions={
        <>
          <Link to={paths.sellBagHow(submission.id)} className={primary}>
            Choose how to sell
          </Link>
          <Link to={routes.sell} className={linkStyle}>
            Save for later
          </Link>
        </>
      }
    >
      <StepHeading
        badge={
          first ? (
            <StatusPill>Needs authentication first</StatusPill>
          ) : (
            outcome?.confidence_label && <StatusPill>{outcome.confidence_label}</StatusPill>
          )
        }
        label={chapterLabel(3)}
        title={first ? 'It passed. Next, LegitApp.' : 'Your bag passed our check.'}
        intro={
          first
            ? 'This bag needs to be authenticated by LegitApp before we can list it.'
            : 'Next, choose how you’d like to sell it.'
        }
      />
      <BagStrip submission={submission} status={status} />
      {first && (
        <section aria-labelledby="why-first" className="mt-6">
          <h2
            id="why-first"
            className={cn(monoLabel, 'border-b border-ink/30 pb-1.5 tracking-[0.08em] text-ink/80')}
          >
            Why
          </h2>
          {first.why && <p className="mt-3 text-[15px] text-ink">{first.why}</p>}
          <p className="mt-2 text-[15px] text-ink/80">
            Send it to LegitApp through us. Once it passes, your listing goes live showing
            “Authenticated by LegitApp”.
          </p>
          <p className="mt-2 text-[14px] text-ink/70">
            Questions? The{' '}
            <Link to={routes.concierge} className="underline underline-offset-4">
              concierge
            </Link>{' '}
            can talk it through with you.
          </p>
        </section>
      )}
      {outcome && outcome.reasons.length > 0 && (
        <Findings items={outcome.reasons.map((reason) => reason.sentence)} />
      )}
    </SellBagFrame>
  )
}

function MorePhotos({ submission, status }: Props) {
  const wanted = status.outcome?.requested_slots ?? []
  // Still to retake: the ones she hasn't taken again yet.
  const slots = status.slots.filter(
    (slot) => wanted.includes(slot.code) && slot.state !== 'ok' && slot.state !== 'checking',
  )
  const count = wanted.length
  const first = slots[0]
  return (
    <SellBagFrame
      chapter={3}
      actions={
        <>
          {first ? (
            <Link to={paths.sellBagShot(submission.id, first.code)} className={primary}>
              Take the photos
            </Link>
          ) : (
            <Link to={paths.sellBagDetails(submission.id)} className={primary}>
              Send them for the check
            </Link>
          )}
          <Link to={routes.sell} className={linkStyle}>
            Later
          </Link>
        </>
      }
    >
      <StepHeading
        badge={<StatusPill>More photos needed</StatusPill>}
        label={chapterLabel(3)}
        title={
          count === 1
            ? 'One more photo, then we can finish.'
            : `${inWords(count)} more photos, then we can finish.`
        }
        intro={
          first
            ? 'Some photos didn’t show enough detail. Everything else is kept.'
            : 'Thank you. Send them, and we’ll finish the check.'
        }
      />
      <ul className="mt-7 border-t border-line">
        {status.slots
          .filter((slot) => wanted.includes(slot.code))
          .map((slot) => {
            const done = slot.state === 'ok' || slot.state === 'checking'
            return (
              <li
                key={slot.code}
                className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3.5 border-b border-line py-3.5"
              >
                {slot.photo?.url ? (
                  <img src={slot.photo.url} alt="" className="size-10 object-cover" />
                ) : (
                  <span aria-hidden className="size-10 bg-sand" />
                )}
                <span>
                  <span className="block text-[15px] text-ink md:text-[14px]">
                    {slotNumber(status.slots, slot.code)} · {slot.name}
                  </span>
                  <span
                    className={cn(
                      'mt-0.5 block text-[13px] md:text-[12px]',
                      done ? 'text-ink/70' : 'text-gold-deep',
                    )}
                  >
                    {done ? 'Taken again' : (slot.photo?.message ?? slot.instructions)}
                  </span>
                </span>
                <Link
                  to={paths.sellBagShot(submission.id, slot.code)}
                  aria-label={`Retake ${slot.name.toLowerCase()}`}
                  className={linkStyle}
                >
                  Retake
                </Link>
              </li>
            )
          })}
      </ul>
    </SellBagFrame>
  )
}

function Declined({ submission, status }: Props) {
  const reasons = status.outcome?.reasons.map((reason) => reason.sentence) ?? []
  // E55/E64: LegitApp's verdict, not our check's: before listing, or after "Authenticate now".
  const legitApp = status.authentication?.first_check
  if (legitApp?.status === 'failed') {
    return (
      <SellBagFrame
        chapter={3}
        actions={
          <>
            <Link to={routes.sell} className={secondary}>
              Back to your desk
            </Link>
            <Link to={routes.concierge} className={linkStyle}>
              Talk to the concierge
            </Link>
          </>
        }
      >
        <StepHeading label="Authentication" title="It didn’t pass LegitApp’s authentication." />
        <BagStrip submission={submission} status={status} />
        <p className={cn(bodyText, 'mt-6')}>{status.outcome?.message ?? legitApp.message}</p>
        {legitApp.reference && (
          <p className="mt-3 text-[14px] text-ink/80 md:text-[13px]">
            LegitApp case {legitApp.reference}
          </p>
        )}
        <p className="mt-4 text-[14px] text-ink/80 md:text-[13px]">
          The concierge can talk it through with you.
        </p>
      </SellBagFrame>
    )
  }
  return (
    <SellBagFrame
      chapter={3}
      actions={
        <>
          <Link to={routes.sell} className={secondary}>
            Back to your desk
          </Link>
          <Link to={routes.concierge} className={linkStyle}>
            Talk to the concierge
          </Link>
        </>
      }
    >
      <StepHeading label={chapterLabel(3)} title="We can’t accept this bag." />
      <BagStrip submission={submission} status={status} />
      <Findings
        items={
          reasons.length > 0
            ? reasons
            : ['Some details don’t match what we expect from this model.']
        }
      />
      <p className={cn(bodyText, 'mt-6')}>
        We don’t say which detail, so the check stays fair for every seller and can’t be gamed.
        Nothing has been charged and nothing is listed.
      </p>
      <p className="mt-4 text-[14px] text-ink/80 md:text-[13px]">
        If you think we’ve got it wrong, the concierge can talk it through with you.
      </p>
    </SellBagFrame>
  )
}
