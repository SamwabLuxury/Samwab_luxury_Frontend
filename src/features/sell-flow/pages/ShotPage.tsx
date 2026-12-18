import { useState } from 'react'
import { isApiError } from '@/shared/api'
import { paths } from '@/shared/config'
import { Link, notFound, useNavigate, useParams } from '@/shared/router'
import { Button } from '@/shared/ui'
import type { SellStatus, Slot, Submission } from '../api/sellApi'
import { Notice, SellBagFrame, StepHeading, chapterLabel } from '../components/SellBagFrame'
import { SlotSample } from '../components/SlotSample'
import { CLOSE_UP_TIPS, retakeSentence } from '../data/shots'
import { DATE_CODE, nextSlot, slotNumber } from '../lib/photos'
import { sellService } from '../model/service'
import { useSellDraft } from '../model/useSellDraft'
import { Stamp } from './CameraPage'
import { Waiting } from './PhotosPage'

const linkStyle =
  'text-[15px] text-ink underline underline-offset-4 hover:text-muted md:text-[14px]'

/**
 * One photo: its result (S5: "Checking…", "Looks good", or a retake with the reason in words,
 * never a score), with its live camera stamp; or, before it is taken, the way into the Samwab
 * camera (build F20: photos are taken live, never uploaded) and the close-up's tip.
 */
export function ShotPage() {
  const { submissionId = '', slot: code = '' } = useParams()
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return <Waiting failed={draft.state === 'error'} retry={draft.reload} />
  }
  const slot = draft.status.slots.find((each) => each.code === code)
  if (!slot) notFound()
  return (
    <Shot
      key={slot.code}
      submission={draft.submission}
      status={draft.status}
      slot={slot}
      reload={draft.reload}
    />
  )
}

interface ShotProps {
  submission: Submission
  status: SellStatus
  slot: Slot
  reload: () => void
}

function Shot({ submission, status, slot, reload }: ShotProps) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const number = slotNumber(status.slots, slot.code)
  const position = `${Number(number)} of ${status.slots.length}`
  const next = nextSlot(status, submission, slot.code)
  const goNext = () =>
    navigate(
      next ? paths.sellBagShot(submission.id, next.code) : paths.sellBagPhotos(submission.id),
    )
  const toCamera = () => navigate(paths.sellBagCamera(submission.id, slot.code))

  async function noDateCode() {
    setBusy(true)
    try {
      await sellService.change(submission.id, { serial_not_found: true })
      reload()
      goNext()
    } catch (error) {
      setBusy(false)
      setProblem(isApiError(error) ? error.message : 'We couldn’t save that. Try again.')
    }
  }

  const heading = (
    <StepHeading
      label={chapterLabel(1, position)}
      title={`${slot.name}.`}
      back={
        <Link
          to={paths.sellBagPhotos(submission.id)}
          className="tracking-normal text-ink normal-case underline underline-offset-4 hover:text-muted"
        >
          All photos
        </Link>
      }
      intro={!slot.photo ? `${slot.instructions.replace(/\.$/, '')}.` : undefined}
    />
  )

  // S5: the result of a photo she has taken.
  if (slot.photo) {
    const optionalLeft = status.slots.filter((each) => !each.is_required && each.state !== 'ok')
    return (
      <SellBagFrame
        chapter={1}
        actions={
          slot.state === 'retake' ? (
            <Button className="h-12 flex-1 px-6 lg:flex-none" onClick={toCamera}>
              Retake with the camera
            </Button>
          ) : slot.state === 'ok' ? (
            <>
              <Button className="h-12 flex-1 px-6 lg:flex-none" onClick={goNext}>
                {next ? 'Next photo' : 'See all photos'}
              </Button>
              <button type="button" className={linkStyle} onClick={toCamera}>
                Retake
              </button>
            </>
          ) : (
            <Link to={paths.sellBagPhotos(submission.id)} className={linkStyle}>
              See all photos
            </Link>
          )
        }
      >
        {heading}
        <div className="mt-7 grid gap-6 md:grid-cols-[320px_minmax(0,1fr)] md:gap-8">
          <figure className="relative">
            <img
              src={slot.photo.url}
              alt={`Your ${slot.name.toLowerCase()} photo`}
              className="aspect-[5/6] w-full bg-sand object-cover max-md:aspect-auto max-md:h-[260px]"
            />
            {slot.photo.stamp && <Stamp text={slot.photo.stamp} />}
          </figure>
          {/* On phones the result comes first, above the photo, so it's never under the bar. */}
          <div aria-live="polite" className="max-md:order-first">
            {slot.state === 'checking' && (
              <>
                <p className="text-[17px] text-ink">Checking the photo…</p>
                <p className="mt-2 text-[15px] leading-relaxed text-muted md:text-[14px]">
                  A few seconds. We check it’s sharp, well lit and the right part of the bag.
                </p>
              </>
            )}
            {slot.state === 'ok' && (
              <>
                <Notice tone="good" title="Looks good">
                  Sharp, well lit and the right part of the bag.
                </Notice>
                {optionalLeft.length > 0 && !next?.is_required && (
                  <p className="mt-4 text-[15px] leading-relaxed text-muted md:text-[14px]">
                    {optionalLeft.length === 1 ? 'An optional photo' : 'Two optional photos'} can
                    help it sell:{' '}
                    {optionalLeft.map((each) => each.name.toLowerCase()).join(', and ')}.
                  </p>
                )}
              </>
            )}
            {slot.state === 'retake' && (
              <>
                <Notice tone="problem" title="Another try, please">
                  {retakeSentence(slot.photo.reason, slot.name, slot.photo.message, slot.code)}
                </Notice>
                <p className="mt-4 text-[15px] leading-relaxed text-muted md:text-[14px]">
                  We keep your other photos. Only this one needs another try.
                </p>
              </>
            )}
          </div>
        </div>
      </SellBagFrame>
    )
  }

  // Not taken yet: photos come only from the live Samwab camera (no uploads).
  return (
    <SellBagFrame
      chapter={1}
      actions={
        <>
          <Button className="h-12 flex-1 px-6 lg:flex-none" onClick={toCamera}>
            Open the camera
          </Button>
          <button type="button" className={linkStyle} onClick={goNext}>
            Skip for now
          </button>
        </>
      }
    >
      {heading}
      <div className="mt-7 grid gap-4 md:grid-cols-[200px_minmax(0,1fr)] md:gap-6">
        <SlotSample
          number={number}
          label={slot.name}
          className="aspect-[200/248] w-full max-md:hidden"
        />
        <div className="border border-line bg-paper px-5 py-5">
          <p className="text-[15px] text-ink md:text-[14px]">
            Photos are taken live with the Samwab camera on your phone; there’s no upload.
          </p>
          {CLOSE_UP_TIPS[slot.code] && (
            <p className="mt-3 text-[15px] leading-relaxed text-muted md:text-[14px]">
              {CLOSE_UP_TIPS[slot.code]}
            </p>
          )}
        </div>
      </div>
      {slot.code === DATE_CODE && !submission.serial_not_found && (
        <p className="mt-5 text-[15px] text-muted md:text-[14px]">
          No date code inside?{' '}
          <button
            type="button"
            className={linkStyle}
            disabled={busy}
            onClick={() => void noDateCode()}
          >
            Tell us there isn’t one
          </button>
        </p>
      )}
      {problem && (
        <div className="mt-5">
          <Notice tone="problem">{problem}</Notice>
        </div>
      )}
    </SellBagFrame>
  )
}
