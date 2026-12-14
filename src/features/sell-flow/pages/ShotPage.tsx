import { useEffect, useRef, useState, type DragEvent } from 'react'
import { isApiError } from '@/shared/api'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, notFound, useNavigate, useParams } from '@/shared/router'
import { Button, buttonStyles } from '@/shared/ui'
import type { SellStatus, Slot, Submission } from '../api/sellApi'
import { Notice, SellBagFrame, StepHeading, chapterLabel } from '../components/SellBagFrame'
import { SlotSample } from '../components/SlotSample'
import { retakeSentence } from '../data/shots'
import { DATE_CODE, fileSize, nextSlot, slotNumber } from '../lib/photos'
import { sellService } from '../model/service'
import { useSellDraft } from '../model/useSellDraft'
import { Waiting } from './PhotosPage'

const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif'
const linkStyle =
  'text-[15px] text-ink underline underline-offset-4 hover:text-muted md:text-[14px]'

/**
 * One photo (S4 take it, S5 its result): the sample to copy and a place to drop or choose the
 * photo; then "Checking…", "Looks good", or a retake with the reason in words (never a score).
 * On phones, "Take the photo" opens the camera; "Choose from your photos" opens the library.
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
  const [chosen, setChosen] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [retaking, setRetaking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  // Free the preview's memory when it changes or the page closes.
  useEffect(() => {
    if (!preview) return undefined
    return () => URL.revokeObjectURL(preview)
  }, [preview])

  const number = slotNumber(status.slots, slot.code)
  const position = `${Number(number)} of ${status.slots.length}`
  const next = nextSlot(status, submission, slot.code)
  const goNext = () =>
    navigate(
      next ? paths.sellBagShot(submission.id, next.code) : paths.sellBagPhotos(submission.id),
    )
  const taking = chosen !== null || slot.state === 'missing' || retaking

  function choose(file: File | undefined) {
    setProblem(null)
    if (!file) return
    if (!/^image\//.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) {
      setProblem('That isn’t a photo. Choose a JPG or HEIC straight from the camera.')
      return
    }
    setChosen(file)
    setPreview(typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : null)
  }

  async function use() {
    if (!chosen) return
    setBusy(true)
    setProblem(null)
    try {
      await sellService.upload(submission.id, slot.code, chosen)
      setChosen(null)
      setPreview(null)
      setRetaking(false)
      reload()
    } catch (error) {
      setProblem(
        isApiError(error)
          ? error.message
          : 'We couldn’t send the photo. Check your connection and try again.',
      )
    } finally {
      setBusy(false)
    }
  }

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
      intro={taking ? `${slot.instructions.replace(/\.$/, '')}. Copy the sample.` : undefined}
    />
  )

  // S5: the result of a photo she has sent.
  if (!taking && slot.photo) {
    const optionalLeft = status.slots.filter((each) => !each.is_required && each.state !== 'ok')
    return (
      <SellBagFrame
        chapter={1}
        actions={
          slot.state === 'retake' ? (
            <>
              <Button className="h-12 flex-1 px-6 lg:flex-none" onClick={() => setRetaking(true)}>
                Retake
              </Button>
              <button type="button" className={linkStyle} onClick={() => setRetaking(true)}>
                See the sample
              </button>
            </>
          ) : slot.state === 'ok' ? (
            <>
              <Button className="h-12 flex-1 px-6 lg:flex-none" onClick={goNext}>
                {next ? 'Next photo' : 'See all photos'}
              </Button>
              <button type="button" className={linkStyle} onClick={() => setRetaking(true)}>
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
          <img
            src={slot.photo.url}
            alt={`Your ${slot.name.toLowerCase()} photo`}
            className="aspect-[5/6] w-full bg-sand object-cover max-md:aspect-auto max-md:h-[260px]"
          />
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
                  {retakeSentence(slot.photo.reason, slot.name, slot.photo.message)}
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

  // S4: take or choose the photo.
  return (
    <SellBagFrame
      chapter={1}
      actions={
        <>
          <Button
            className="h-12 flex-1 px-6 lg:flex-none"
            disabled={!chosen || busy}
            onClick={() => void use()}
          >
            {busy ? 'Sending…' : 'Use this photo'}
          </Button>
          {chosen ? (
            <button
              type="button"
              className={linkStyle}
              onClick={() => {
                setChosen(null)
                setPreview(null)
              }}
            >
              Choose another
            </button>
          ) : (
            <button type="button" className={linkStyle} onClick={goNext}>
              Skip for now
            </button>
          )}
        </>
      }
    >
      {heading}
      <div className="mt-7 grid gap-4 md:grid-cols-[200px_minmax(0,1fr)] md:gap-6">
        <div>
          <SlotSample
            number={number}
            label={slot.name}
            className="aspect-[200/248] w-full max-md:hidden"
          />
          <p className="mt-2 font-mono text-[11px] tracking-[0.12em] text-muted uppercase max-md:hidden">
            Sample
          </p>
        </div>
        <DropZone
          chosen={chosen}
          preview={preview}
          minEdge={slot.min_long_edge}
          onChoose={choose}
          disabled={busy}
        />
      </div>
      {slot.code === DATE_CODE && !submission.serial_not_found && !chosen && (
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

function DropZone({
  chosen,
  preview,
  minEdge,
  onChoose,
  disabled,
}: {
  chosen: File | null
  preview: string | null
  minEdge: number
  onChoose: (file: File | undefined) => void
  disabled: boolean
}) {
  const library = useRef<HTMLInputElement>(null)
  const camera = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [previewFailed, setPreviewFailed] = useState(false)

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setOver(false)
    onChoose(event.dataTransfer.files[0])
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
      className={cn(
        'flex min-h-[264px] flex-col items-center justify-center border border-dashed px-5 py-8 text-center',
        over ? 'border-ink bg-sand/50' : 'border-ink/30 bg-paper',
      )}
    >
      {chosen ? (
        <>
          {preview && !previewFailed ? (
            <img
              src={preview}
              alt="The photo you chose"
              onError={() => setPreviewFailed(true)}
              className="max-h-[200px] w-auto object-contain"
            />
          ) : null}
          <p className="mt-3 font-mono text-[12px] text-ink">
            {chosen.name} · {fileSize(chosen.size)}
          </p>
        </>
      ) : (
        <>
          <p className="text-[17px] text-ink max-md:hidden">Drop a photo here</p>
          <p className="mt-1.5 max-w-[30rem] text-[14px] leading-relaxed text-muted md:text-[13px]">
            JPG or HEIC, straight from the camera. At least {minEdge.toLocaleString('en-US')} px on
            the long side.
          </p>
          <div className="mt-5 flex flex-col items-center gap-3">
            <button
              type="button"
              disabled={disabled}
              onClick={() => camera.current?.click()}
              className={buttonStyles({ className: 'h-12 px-6 md:hidden' })}
            >
              Take the photo
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => library.current?.click()}
              className={buttonStyles({ variant: 'outline', className: 'h-12 px-6' })}
            >
              <span className="md:hidden">Choose from your photos</span>
              <span className="max-md:hidden">Choose a photo</span>
            </button>
          </div>
        </>
      )}
      <input
        ref={library}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose a photo"
        onChange={(event) => onChoose(event.target.files?.[0])}
      />
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-label="Take the photo"
        onChange={(event) => onChoose(event.target.files?.[0])}
      />
    </div>
  )
}
