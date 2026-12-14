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
import { PHOTO_TIPS } from '../data/shots'
import {
  countPhotos,
  hasStarted,
  inWords,
  nextSlot,
  slotAction,
  slotNumber,
  slotStateWords,
  stillNeeded,
} from '../lib/photos'
import { useSellDraft } from '../model/useSellDraft'

const linkStyle =
  'text-[15px] text-ink underline underline-offset-4 hover:text-muted md:text-[14px]'

/**
 * Photos (chapter II). Before her first photo, the guide (S3: tips and the eleven slots with
 * their samples); after it, the checklist (S6: each slot's state, what's still needed, and
 * the two optional photos once the needed ones are in).
 */
export function PhotosPage() {
  const { submissionId = '' } = useParams()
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
  const first = nextSlot(status, submission)
  const counts = countPhotos(status, submission)
  return (
    <SellBagFrame
      chapter={1}
      wide
      actions={
        <Link
          to={
            first
              ? paths.sellBagShot(submission.id, first.code)
              : paths.sellBagPhotos(submission.id)
          }
          className={buttonStyles({ className: 'h-12 flex-1 px-6 lg:flex-none' })}
        >
          Take the photos
        </Link>
      }
    >
      <StepHeading
        label={chapterLabel(1)}
        title={`${inWords(status.slots.length)} photos, in daylight.`}
        intro={`${inWords(counts.needed)} are needed; ${inWords(counts.optional).toLowerCase()} are optional and help it sell. Each has a sample to copy. We check every photo as you go.`}
      />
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
      {needed && status.slots.some((slot) => slot.state !== 'checking' && slot.photo) ? (
        <div className="mt-5">
          <Notice>{needed}</Notice>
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
