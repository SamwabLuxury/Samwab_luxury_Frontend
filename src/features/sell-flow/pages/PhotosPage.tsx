import { useEffect } from 'react'
import { notFound, Link, useParams } from '@/shared/router'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { buttonStyles, Button } from '@/shared/ui'
import type { SellStatus, Submission } from '../api/sellApi'
import {
  type ChapterIndex,
  Notice,
  SellBagFrame,
  StepHeading,
  chapterLabel,
  monoLabel,
} from '../components/SellBagFrame'
import { SlotSample } from '../components/SlotSample'
import { PHOTO_TIPS, retakeSentence } from '../data/shots'
import {
  countPhotos,
  hasStarted,
  inWords,
  retakesNeeded,
  slotAction,
  slotNumber,
  slotStateWords,
  stillNeeded,
} from '../lib/photos'
import { looksLikePhone } from '../lib/camera'
import { sellService } from '../model/service'
import { useSellDraft } from '../model/useSellDraft'

/** The Figma's three rules of the live camera (S3.1). */
const CAMERA_RULES = [
  { title: 'Live camera only', body: 'No gallery, no uploads, on any device.' },
  {
    title: 'Your session code',
    body: 'A one-time code you write on paper and show in the first photo.',
  },
  { title: 'Random checks', body: 'Twice, the camera asks for a pose we choose at random.' },
] as const

const linkStyle =
  'text-[15px] text-ink underline underline-offset-4 hover:text-muted md:text-[14px]'

/**
 * Photos (chapter II). Before her first photo, the guide (S3: tips and the eleven slots with
 * their samples); after it, the checklist (S6: each slot's state, what's still needed, and
 * the two optional photos once the needed ones are in).
 */
export function PhotosPage() {
  const { submissionId = '' } = useParams()
  // E71: someone coming back to a bag starts here; wake the photo service for her photos.
  useEffect(() => void sellService.wake(), [])
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return <Waiting failed={draft.state === 'error'} retry={draft.reload} />
  }
  return hasStarted(draft.status, draft.submission) ? (
    <Checklist submission={draft.submission} status={draft.status} />
  ) : (
    <Guide submission={draft.submission} status={draft.status} />
  )
}

function Guide({ submission, status }: { submission: Submission; status: SellStatus }) {
  const counts = countPhotos(status, submission)
  const phone = looksLikePhone()
  return (
    <SellBagFrame
      chapter={1}
      wide
      actions={
        <>
          <Link
            to={paths.sellBagCamera(submission.id)}
            className={buttonStyles({ className: 'h-12 flex-1 px-6 lg:flex-none' })}
          >
            {phone ? 'Open the camera' : 'Pair my phone'}
          </Link>
          <p className="text-[13px] text-muted max-lg:hidden md:text-[12px]">
            Your phone is the camera; this screen shows each photo as it’s taken.
          </p>
        </>
      }
    >
      <StepHeading
        label={chapterLabel(1)}
        title={`${inWords(status.slots.length)} photos, in daylight.`}
        intro={`${inWords(counts.needed)} are needed; ${inWords(counts.optional).toLowerCase()} are optional and help it sell. They’re taken live in the Samwab camera on your phone; there’s no upload, so every photo is of the bag in your hands.`}
      />
      <ul className="mt-7 grid gap-4 border-y border-line py-5 md:grid-cols-3 md:gap-6">
        {CAMERA_RULES.map((rule) => (
          <li key={rule.title}>
            <span className={cn(monoLabel, 'block text-gold-deep')}>{rule.title}</span>
            <span className="mt-1.5 block text-[14px] leading-snug text-ink md:text-[13px]">
              {rule.body}
            </span>
          </li>
        ))}
      </ul>
      <ul className="mt-7 grid grid-cols-2 gap-x-5 gap-y-4 border border-line bg-paper px-5 py-4 md:grid-cols-4">
        {PHOTO_TIPS.map((tip) => (
          <li key={tip.title}>
            <span className="block text-[15px] text-ink md:text-[14px]">{tip.title}</span>
            <span className="mt-0.5 block text-[13px] text-muted md:text-[12px]">{tip.body}</span>
          </li>
        ))}
      </ul>
      <ol className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-6">
        {status.slots.map((slot) => {
          const number = slotNumber(status.slots, slot.code)
          return (
            <li key={slot.code}>
              <SlotSample number={number} label={slot.name} className="aspect-[126/145] w-full" />
              <p className="mt-3 text-[15px] text-ink md:text-[14px]">
                {number} · {slot.name}
              </p>
              <p className="mt-1 text-[13px] leading-snug text-muted md:text-[12px]">
                {slot.is_required
                  ? slot.instructions.replace(/\.$/, '')
                  : `Optional · ${slot.benefit ?? slot.instructions}`}
              </p>
            </li>
          )
        })}
      </ol>
    </SellBagFrame>
  )
}

function Checklist({ submission, status }: { submission: Submission; status: SellStatus }) {
  const counts = countPhotos(status, submission)
  const needed = stillNeeded(status, submission)
  const retakes = retakesNeeded(status, submission)
  const checking = status.slots.filter((slot) => slot.state === 'checking').length
  const optionalLeft = status.slots.filter((slot) => !slot.is_required && slot.state !== 'ok')
  return (
    <SellBagFrame
      chapter={1}
      actions={
        <>
          {status.ready_to_check ? (
            <Link
              to={paths.sellBagDetails(submission.id)}
              className={buttonStyles({ className: 'h-12 flex-1 px-6 lg:flex-none' })}
            >
              Continue to details
            </Link>
          ) : (
            <Button className="h-12 flex-1 px-6 lg:flex-none" disabled>
              Continue to details
            </Button>
          )}
          <Link to={routes.sell} className={linkStyle}>
            Save and finish later
          </Link>
        </>
      }
    >
      <StepHeading label={chapterLabel(1)} title="Your photos." />
      <p className={cn(monoLabel, 'mt-6 text-muted')}>
        {counts.neededDone} of {counts.needed} needed · {counts.optionalDone} of {counts.optional}{' '}
        optional
      </p>
      {status.slots.some((slot) => slot.state === 'missing' || slot.state === 'retake') && (
        <p className="mt-3 text-[15px] md:text-[14px]">
          <Link to={paths.sellBagCamera(submission.id)} className={linkStyle}>
            Open the Samwab camera
          </Link>{' '}
          <span className="text-muted">to take the rest.</span>
        </p>
      )}
      {retakes.length > 0 ? (
        // F20d: what is holding her up, why, and the way to fix it, in one place.
        <section aria-label="Before we can check your bag" className="mt-5">
          <Notice title="Before we can check your bag">
            <ul className="space-y-1.5">
              {retakes.map((slot) => (
                <li key={slot.code}>
                  <span className="text-ink">
                    Photo {slotNumber(status.slots, slot.code)} · {slot.name}:
                  </span>{' '}
                  {retakeSentence(
                    slot.photo?.reason ?? null,
                    slot.name,
                    slot.photo?.message ?? null,
                    slot.code,
                  )}
                </li>
              ))}
            </ul>
            {needed &&
              status.slots.some((slot) => slot.is_required && slot.state === 'missing') && (
                <p className="mt-2">{needed}</p>
              )}
            <Link
              to={paths.sellBagCamera(submission.id, retakes[0]?.code)}
              className={buttonStyles({ className: 'mt-4 h-11 px-5' })}
            >
              {retakes.length === 1
                ? `Retake photo ${slotNumber(status.slots, retakes[0]!.code)}`
                : 'Retake them in the Samwab camera'}
            </Link>
          </Notice>
        </section>
      ) : needed && status.slots.some((slot) => slot.state !== 'checking' && slot.photo) ? (
        <div className="mt-5">
          <Notice>{needed}</Notice>
        </div>
      ) : !needed && checking > 0 && !status.ready_to_check ? (
        <div className="mt-5">
          <Notice title="Checking your photos">
            {`We’re checking ${inWords(checking).toLowerCase()} ${checking === 1 ? 'photo' : 'photos'}. It takes a few seconds; Continue opens as soon as they pass.`}
          </Notice>
        </div>
      ) : !needed && optionalLeft.length > 0 ? (
        <div className="mt-5">
          <Notice
            title={`${inWords(optionalLeft.length)} more ${optionalLeft.length === 1 ? 'photo' : 'photos'} could help it sell`}
          >
            Buyers look for corners and wear, and for the full set. Bags shown with both get fewer
            questions.
          </Notice>
        </div>
      ) : null}
      <ol className="mt-6 border-t border-line">
        {status.slots.map((slot) => {
          const action = slotAction(slot, submission)
          const words = slotStateWords(slot, status, submission)
          const flagged = slot.state === 'retake' || words.startsWith('Needed')
          return (
            <li
              key={slot.code}
              className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3.5 border-b border-line py-3.5"
            >
              {slot.photo?.url ? (
                <img src={slot.photo.url} alt="" className="size-10 object-cover" />
              ) : (
                <SlotSample number="" label={slot.name} className="size-10" />
              )}
              <span>
                <span className="block text-[15px] text-ink md:text-[14px]">
                  {slotNumber(status.slots, slot.code)} · {slot.name}
                </span>
                <span
                  className={cn(
                    'mt-0.5 block text-[13px] md:text-[12px]',
                    flagged ? 'text-danger' : slot.state === 'ok' ? 'text-ink/70' : 'text-muted',
                  )}
                >
                  {words}
                </span>
              </span>
              {action && (
                <Link to={paths.sellBagShot(submission.id, slot.code)} className={linkStyle}>
                  {action}
                  <span className="sr-only"> {slot.name.toLowerCase()}</span>
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </SellBagFrame>
  )
}

/** Loading, or a failed load with a way to try again. */
export function Waiting({
  failed,
  retry,
  chapter = 1,
}: {
  failed: boolean
  retry: () => void
  chapter?: ChapterIndex
}) {
  return (
    <SellBagFrame chapter={chapter}>
      {failed ? (
        <div>
          <Notice tone="problem">
            We couldn’t load your draft. Check your connection and try again.
          </Notice>
          <Button className="mt-5 h-11 px-6" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : (
        <p role="status" className="text-[15px] text-muted">
          Loading your draft…
        </p>
      )}
    </SellBagFrame>
  )
}
