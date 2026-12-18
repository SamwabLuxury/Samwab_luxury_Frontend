import { useCallback, useEffect, useRef, useState } from 'react'
import { isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, notFound, useNavigate, useParams, useSearchParams } from '@/shared/router'
import { Button, buttonStyles } from '@/shared/ui'
import type { CameraMonitor, CameraStarted, SellStatus } from '../api/sellApi'
import {
  Notice,
  SellBagFrame,
  StepHeading,
  chapterLabel,
  monoLabel,
} from '../components/SellBagFrame'
import { looksLikePhone } from '../lib/camera'
import { slotNumber } from '../lib/photos'
import { cameraService } from '../model/service'
import { useSellDraft } from '../model/useSellDraft'
import { Waiting } from './PhotosPage'

const linkStyle =
  'text-[15px] text-ink underline underline-offset-4 hover:text-muted md:text-[14px]'
/** How often her computer asks how the session is going. */
const WATCH_MS = 2_000

/**
 * Her computer while the Samwab camera runs on her phone (backend E54): first the QR code that
 * pairs her phone (S3.2 "Your phone is the camera."), then the monitor (S4.1 "Shooting on your
 * phone.") with each photo as it lands, or "Your phone went to sleep." (S4.2). On a phone, the
 * same page offers this phone's own camera.
 */
export function CameraPage() {
  const { submissionId = '' } = useParams()
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return <Waiting failed={draft.state === 'error'} retry={draft.reload} />
  }
  return <Camera submissionId={draft.submission.id} status={draft.status} reload={draft.reload} />
}

/** The phone link, opening on the photo she chose to take (F20e). */
function withSlot(url: string, slot: string | null): string {
  if (!slot) return url
  return `${url}${url.includes('?') ? '&' : '?'}slot=${encodeURIComponent(slot)}`
}

function Camera({
  submissionId,
  status,
  reload,
}: {
  submissionId: string
  status: SellStatus
  reload: () => void
}) {
  const navigate = useNavigate()
  // F20e: "Retake" on a photo opens the camera on that photo, not on the next one to take.
  const [params] = useSearchParams()
  const slot = params.get('slot')
  const [monitor, setMonitor] = useState<CameraMonitor | null>(null)
  const [started, setStarted] = useState<CameraStarted | null>(null)
  const [qr, setQr] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const shown = useRef(0)

  const startSession = useCallback(async () => {
    setBusy(true)
    setProblem(null)
    try {
      const fresh = await cameraService.start(submissionId)
      setStarted(fresh)
      setMonitor(fresh)
      // Drawn here, in the browser: the one-time link never goes to another service.
      const QRCode = await import('qrcode')
      const drawn = await QRCode.toDataURL(withSlot(fresh.pair_url, slot), {
        margin: 1,
        width: 240,
      }).catch(() => null)
      setQr(drawn)
    } catch (error) {
      setProblem(
        isApiError(error)
          ? error.message
          : 'We couldn’t start the camera. Check your connection and try again.',
      )
    } finally {
      setBusy(false)
    }
  }, [submissionId, slot])

  // A new phone link for the open session (E54b). On a phone it opens the camera at once:
  // in the first live test her phone left the camera and nothing could bring it back.
  const reconnectSession = useCallback(
    async (openHere: boolean) => {
      setBusy(true)
      setProblem(null)
      try {
        const fresh = await cameraService.reconnect(submissionId)
        if (openHere) {
          navigate(paths.sellCamera(fresh.pair_token, slot ?? undefined))
          return
        }
        setStarted(fresh)
        setMonitor(fresh)
        const QRCode = await import('qrcode')
        setQr(
          await QRCode.toDataURL(withSlot(fresh.pair_url, slot), { margin: 1, width: 240 }).catch(
            () => null,
          ),
        )
      } catch (error) {
        setProblem(
          isApiError(error)
            ? error.message
            : 'We couldn’t reconnect the camera. Check your connection and try again.',
        )
      } finally {
        setBusy(false)
      }
    },
    [submissionId, navigate, slot],
  )

  // The draft's reload changes identity on each render; the watcher keeps the newest.
  const reloadDraft = useRef(reload)
  useEffect(() => {
    reloadDraft.current = reload
  }, [reload])
  // A session is opened once per visit, never again by a re-render (each start ends the last).
  const opened = useRef(false)

  // Open a session on arrival unless her phone is linked; then watch it.
  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const watch = async () => {
      try {
        const now = await cameraService.monitor(submissionId)
        if (!active) return
        const linked = now.state === 'connected' || now.state === 'asleep'
        if (!opened.current && linked && looksLikePhone()) {
          // On her phone, an open session means "take me back to the camera".
          opened.current = true
          await reconnectSession(true) // leaves this page; on a failure the monitor shows why
        } else if (!opened.current && !linked) {
          // A waiting session's link was shown once, so she gets a new one.
          opened.current = true
          await startSession()
        } else {
          opened.current = true
          setMonitor(now)
          if (now.photos_taken !== shown.current) {
            shown.current = now.photos_taken
            reloadDraft.current()
          }
        }
      } catch {
        // Keep the last state; the next look may work.
      }
      if (active) timer = setTimeout(() => void watch(), WATCH_MS)
    }
    void watch()
    return () => {
      active = false
      if (timer) clearTimeout(timer)
    }
  }, [submissionId, startSession, reconnectSession])

  async function endSession() {
    setBusy(true)
    try {
      setMonitor(await cameraService.end(submissionId))
    } catch (error) {
      setProblem(isApiError(error) ? error.message : 'We couldn’t end the session. Try again.')
    } finally {
      setBusy(false)
    }
  }

  function useThisPhone() {
    if (started) navigate(paths.sellCamera(started.pair_token, slot ?? undefined))
  }

  const state = monitor?.state ?? 'none'
  const linked = state === 'connected' || state === 'asleep'
  const over = state === 'ended' || state === 'expired'

  const actions = linked ? (
    <>
      {state === 'asleep' && (
        <Button
          className="h-12 flex-1 px-6 lg:flex-none"
          onClick={() => void reconnectSession(false)}
          disabled={busy}
        >
          Reconnect my phone
        </Button>
      )}
      <Link
        to={paths.sellBagPhotos(submissionId)}
        className={buttonStyles({
          variant: state === 'asleep' ? 'outline' : undefined,
          className: 'h-12 flex-1 px-6 lg:flex-none',
        })}
      >
        Continue to the checklist
      </Link>
      <button type="button" className={linkStyle} onClick={() => void endSession()} disabled={busy}>
        End the session
      </button>
    </>
  ) : (
    <Link to={paths.sellBagPhotos(submissionId)} className={linkStyle}>
      Back to the guide
    </Link>
  )

  return (
    <SellBagFrame chapter={1} wide actions={actions}>
      {problem && (
        <div className="mb-6">
          <Notice tone="problem">{problem}</Notice>
        </div>
      )}
      {linked && monitor ? (
        <Monitor monitor={monitor} status={status} />
      ) : over ? (
        <>
          <StepHeading
            label={chapterLabel(1)}
            title="The session has ended."
            intro="Your photos are kept. Start a new session to take more; you’ll get a new code."
          />
          <Button className="mt-6 h-12 px-6" onClick={() => void startSession()} disabled={busy}>
            Start a new session
          </Button>
        </>
      ) : (
        <Pairing
          started={started}
          qr={qr}
          total={status.slots.length}
          onThisPhone={useThisPhone}
          busy={busy}
        />
      )}
    </SellBagFrame>
  )
}

/** S3.2: scan the code with her phone. */
function Pairing({
  started,
  qr,
  total,
  onThisPhone,
  busy,
}: {
  started: CameraStarted | null
  qr: string | null
  total: number
  onThisPhone: () => void
  busy: boolean
}) {
  const phone = looksLikePhone()
  return (
    <>
      <StepHeading
        label={chapterLabel(1)}
        title="Your phone is the camera."
        intro={
          phone
            ? 'Open the Samwab camera on this phone, or scan the code from another phone.'
            : 'Scan the code with your phone. The Samwab camera opens there, and this screen becomes your monitor: each photo appears here as you take it.'
        }
      />
      {phone && (
        <Button className="mt-6 h-12 w-full px-6" onClick={onThisPhone} disabled={!started || busy}>
          Open the camera on this phone
        </Button>
      )}
      <section
        aria-label="Pair your phone"
        className="mt-7 grid gap-6 border border-line bg-paper px-6 py-6 sm:grid-cols-[auto_1fr] sm:items-center"
      >
        <div className="size-[160px] bg-paper">
          {qr ? (
            <img
              src={qr}
              alt="QR code that opens the Samwab camera on your phone"
              className="size-full"
            />
          ) : (
            <div className="size-full animate-pulse bg-sand" aria-hidden />
          )}
        </div>
        <div>
          <h2 className="text-[16px] text-ink md:text-[15px]">Scan with your phone camera</h2>
          <p className="mt-2 text-[14px] text-ink/80 md:text-[13px]">
            The link works for 30 minutes and only on the first phone that opens it.
          </p>
          <p role="status" className={cn(monoLabel, 'mt-4 flex items-center gap-2 text-ink/80')}>
            <span aria-hidden className="size-1.5 rounded-full bg-gold" />
            Waiting for your phone · {started?.slots_done ?? 0} of {total} photos
          </p>
          {!phone && started && (
            <button
              type="button"
              className={cn(linkStyle, 'mt-4 text-[13px] md:text-[12px]')}
              onClick={onThisPhone}
            >
              This computer has a camera? Use it instead
            </button>
          )}
        </div>
      </section>
      <p className="mt-5 text-[14px] text-ink/80 md:text-[13px]">
        No smartphone? The concierge can arrange a photo appointment with you.{' '}
        <Link to={routes.concierge} className="underline underline-offset-4 hover:text-muted">
          Talk to the concierge
        </Link>
      </p>
    </>
  )
}

/** S4.1 (connected) and S4.2 (asleep): each photo lands here as it's taken. */
function Monitor({ monitor, status }: { monitor: CameraMonitor; status: SellStatus }) {
  const asleep = monitor.state === 'asleep'
  const minutes = Math.ceil(monitor.seconds_left / 60)
  // "7K4R · 12 DEC 14:09 · SAMWAB CAMERA" → "12 DEC" (the Figma's session bar).
  const day = (monitor.latest?.stamp.split(' · ')[1] ?? '').split(' ').slice(0, 2).join(' ')
  const next = status.slots.find((slot) => slot.state === 'missing' || slot.state === 'retake')
  const nextLabel = next ? `${slotNumber(status.slots, next.code)} · ${next.name}` : null
  return (
    <>
      <StepHeading
        label={chapterLabel(1, 'Live from your phone')}
        title={asleep ? 'Your phone went to sleep.' : 'Shooting on your phone.'}
      />
      <div
        role="status"
        className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-espresso px-5 py-3.5 text-paper"
      >
        <span className="flex items-center gap-2.5 text-[14px]">
          <span
            aria-hidden
            className={cn('size-2 rounded-full', asleep ? 'bg-tone-stone' : 'bg-[#5d8a5a]')}
          />
          {asleep ? 'Phone not connected' : `${monitor.device ?? 'Phone'} connected`}
        </span>
        <span className={cn(monoLabel, 'text-gold-soft')}>
          Session {monitor.code}
          {day ? ` · ${day}` : ''} · {minutes} min left
        </span>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <figure className="relative aspect-[4/5] overflow-hidden bg-sand">
          {monitor.latest ? (
            <>
              <img
                src={monitor.latest.url}
                alt={`Latest photo: ${monitor.latest.name}`}
                className="size-full object-cover"
              />
              <Stamp text={monitor.latest.stamp} />
            </>
          ) : (
            <p className="flex size-full items-center justify-center px-8 text-center text-[14px] text-muted">
              Your first photo appears here: the bag with your session code on paper next to it.
            </p>
          )}
        </figure>
        <div>
          {monitor.latest && (
            <p className={cn(monoLabel, 'text-ink/80')}>
              Latest · {slotNumber(status.slots, monitor.latest.slot)} {monitor.latest.name}
            </p>
          )}
          <p className="mt-3 text-[15px] leading-relaxed text-ink md:text-[14px]">
            {asleep
              ? 'If the camera is still open on your phone, wake it and carry on. If you closed it, tap “Reconnect my phone” and scan the new code. Your code and photos stay the same.'
              : nextLabel
                ? `Now shooting ${nextLabel} on your phone. Each photo lands here the moment it’s taken, then we check it.`
                : 'Every photo is in. Continue to the checklist when you’re ready.'}
          </p>
          <ol className="mt-5 grid grid-cols-6 gap-2" aria-label="Your photos">
            {status.slots.map((slot) => {
              const number = slotNumber(status.slots, slot.code)
              const current = next?.code === slot.code
              return (
                <li
                  key={slot.code}
                  aria-label={`${number} ${slot.name}: ${slot.photo ? 'taken' : 'to take'}`}
                  className={cn(
                    'relative flex aspect-square items-center justify-center overflow-hidden font-mono text-[11px] text-muted',
                    slot.photo
                      ? 'bg-sand'
                      : current
                        ? 'border border-gold text-gold-deep'
                        : 'border border-dashed border-ink/25',
                  )}
                >
                  {slot.photo?.url ? (
                    <img src={slot.photo.url} alt="" className="size-full object-cover" />
                  ) : (
                    number
                  )}
                </li>
              )
            })}
          </ol>
          <p className={cn(monoLabel, 'mt-4 text-muted')}>
            {monitor.slots_done} of {monitor.slots_total}
            {asleep
              ? ' · Paused'
              : nextLabel
                ? ` · Shooting ${slotNumber(status.slots, next!.code)}`
                : ''}
          </p>
          <ul className="mt-5 space-y-1 text-[13px] text-muted md:text-[12px]">
            {monitor.checks.map((check) => (
              <li key={check.number}>
                Random check {check.number}:{' '}
                {check.status === 'done'
                  ? 'taken'
                  : check.status === 'asked'
                    ? 'on your phone now'
                    : 'still to come'}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

/** "7K4R · 12 DEC 14:09 · SAMWAB CAMERA" over a live photo. */
export function Stamp({ text, className }: { text: string; className?: string }) {
  return (
    <figcaption
      className={cn(
        'absolute bottom-2.5 left-2.5 flex items-center gap-1.5 bg-espresso/90 px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-paper',
        className,
      )}
    >
      <span aria-hidden className="size-1 rounded-full bg-gold" />
      {text}
    </figcaption>
  )
}
