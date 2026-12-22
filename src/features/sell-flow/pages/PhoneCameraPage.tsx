import { useCallback, useEffect, useRef, useState } from 'react'
import { isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, useParams, useSearchParams } from '@/shared/router'
import { Button } from '@/shared/ui'
import type { PhoneSession, Slot } from '../api/sellApi'
import { monoLabel } from '../components/SellBagFrame'
import { SlotSample } from '../components/SlotSample'
import { CLOSE_UP_TIPS, PHOTO_TIPS, retakeSentence } from '../data/shots'
import {
  CameraUnavailable,
  type CameraProblem,
  TOO_BRIGHT,
  TOO_DARK,
  brightness,
  openCamera,
  stopCamera,
  takeFrame,
} from '../lib/camera'
import { currentSlot, slotNumber } from '../lib/photos'
import { flash, shutterFeedback } from '../lib/shutter'
import { cameraService } from '../model/service'
import { Stamp } from './CameraPage'

/** How often the phone tells our server it's still here (and hears about random checks). */
const HEARTBEAT_MS = 3_000
const KEY_PREFIX = 'samwab-camera:'

type Over = 'session_over' | 'link_invalid' | 'already_paired' | CameraProblem

/**
 * The Samwab camera on her phone (S4 mobile; backend E54). The QR link's token pairs this phone
 * once; from then on its camera key (kept for this tab) is the only permission. Photos are live
 * frames, never files: there is no gallery here. The first photo shows her session code on paper;
 * twice a random check asks for a pose with a short countdown; each photo comes back stamped.
 */
export function PhoneCameraPage() {
  const { token = '' } = useParams()
  // F20e: the photo she chose to take or retake ("Retake" on the checklist), if any.
  const [params] = useSearchParams()
  const startSlot = params.get('slot')
  const [key, setKey] = useState<string | null>(() => readKey(token))
  const [live, setLive] = useState<Live | null>(null)
  const [over, setOver] = useState<Over | null>(null)
  const session = live?.session ?? null

  // When each answer came, and when each random check first reached this phone: the clocks
  // count from these (our server's clock and the phone's may differ).
  const take = useCallback((fresh: PhoneSession) => {
    const now = Date.now()
    setLive((before) => {
      // A check asked again (its time ran out) has a new asked_at: its countdown starts again.
      const check = fresh.check ? `${fresh.check.number}:${fresh.check.asked_at}` : null
      const same = before && check !== null && before.checkId === check
      return {
        session: fresh,
        at: now,
        checkId: check,
        checkSeenAt: same ? before.checkSeenAt : check ? now : null,
      }
    })
  }, [])

  // Stable, so the camera opens once per visit: the Viewfinder opens it in an effect that
  // depends on this (a new function on every answer reopened it every 3 seconds, and the
  // iPhone's picture went black: the first live test, 18 Dec).
  const end = useCallback(
    (reason: Over) => {
      forgetKey(token)
      setOver(reason)
    },
    [token],
  )

  const refresh = useCallback(
    async (useKey: string) => {
      try {
        take(await cameraService.phone(useKey))
      } catch (error) {
        if (isApiError(error) && (error.status === 410 || error.status === 403)) {
          forgetKey(token)
          setOver('session_over')
        }
      }
    },
    [token, take],
  )

  // Pair once (the token works once); a reload uses the key kept for this tab.
  useEffect(() => {
    let active = true
    if (key) {
      const first = setTimeout(() => void refresh(key), 0)
      return () => {
        active = false
        clearTimeout(first)
      }
    }
    cameraService
      .pair(token)
      .then((paired) => {
        // Kept at once: the token works only once, even if this view has gone.
        keepKey(token, paired.camera_key)
        if (!active) return
        setKey(paired.camera_key)
        take(paired)
      })
      .catch((error: unknown) => {
        if (!active) return
        const code = isApiError(error) ? error.code : ''
        const kept = code === 'camera_already_paired' ? readKey(token) : null
        if (kept) return setKey(kept) // this tab paired it a moment ago
        setOver(
          code === 'camera_already_paired'
            ? 'already_paired'
            : code === 'camera_link_invalid'
              ? 'link_invalid'
              : 'session_over',
        )
      })
    return () => {
      active = false
    }
  }, [token, key, refresh, take])

  // The heartbeat: keeps her computer "connected" and brings random checks.
  useEffect(() => {
    if (!key || over) return undefined
    const timer = setInterval(() => void refresh(key), HEARTBEAT_MS)
    return () => clearInterval(timer)
  }, [key, over, refresh])

  if (over) return <OverScreen over={over} submissionId={session?.submission_id ?? null} />
  if (!key || !live || !session) {
    return (
      <Screen>
        <p role="status" className="m-auto text-[15px] text-paper/80">
          Opening the Samwab camera…
        </p>
      </Screen>
    )
  }
  return (
    <Viewfinder cameraKey={key} live={live} startSlot={startSlot} onSession={take} onOver={end} />
  )
}

interface Live {
  session: PhoneSession
  /** When this answer came (the phone's clock). */
  at: number
  checkId: string | null
  /** When the random check on screen first reached this phone. */
  checkSeenAt: number | null
}

function Viewfinder({
  cameraKey,
  live,
  startSlot,
  onSession,
  onOver,
}: {
  cameraKey: string
  live: Live
  startSlot: string | null
  onSession: (session: PhoneSession) => void
  onOver: (reason: Over) => void
}) {
  const { session } = live
  const video = useRef<HTMLVideoElement>(null)
  const [streaming, setStreaming] = useState(false)
  const [light, setLight] = useState<'dark' | 'bright' | null>(null)
  const [picked, setPicked] = useState<string | null>(startSlot)
  // F20e: she can choose any photo to take or redo, from the label at the top.
  const [choosing, setChoosing] = useState(false)
  // F20e: the code photo waits for her "yes, the code is in it" before it is sent.
  const [confirming, setConfirming] = useState<{ file: File; preview: string | null } | null>(null)
  const [captured, setCaptured] = useState<{ slot: Slot; preview: string | null } | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [helping, setHelping] = useState(false)
  const [sample, setSample] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  // What she hears and sees the moment the picture is taken, then while it is sent (F20d).
  const flashed = useRef<HTMLDivElement>(null)
  const [sent, setSent] = useState<string | null>(null)
  const taken = () => {
    shutterFeedback()
    flash(flashed.current)
  }
  useEffect(() => {
    if (!sent) return
    const timer = setTimeout(() => setSent(null), 4_000)
    return () => clearTimeout(timer)
  }, [sent])

  // The camera itself.
  useEffect(() => {
    let stream: MediaStream | null = null
    let active = true
    openCamera()
      .then((opened) => {
        if (!active) return stopCamera(opened)
        stream = opened
        if (video.current) {
          video.current.srcObject = opened
          void video.current.play?.()
        }
        setStreaming(true)
      })
      .catch((error: unknown) => {
        if (active) onOver(error instanceof CameraUnavailable ? error.problem : 'unsupported')
      })
    return () => {
      active = false
      stopCamera(stream)
    }
  }, [onOver])

  // The live hint: too dark or too bright.
  useEffect(() => {
    if (!streaming) return undefined
    const timer = setInterval(() => {
      const level = video.current ? brightness(video.current) : null
      setLight(
        level === null ? null : level < TOO_DARK ? 'dark' : level > TOO_BRIGHT ? 'bright' : null,
      )
    }, 800)
    return () => clearInterval(timer)
  }, [streaming])

  // The clocks: the session's time left, and the random check's countdown.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1_000)
    return () => clearInterval(timer)
  }, [])
  // `now` ticks once a second, so it can be just before the moment a session or check
  // arrived: never count above where it started (F31: the check showed 0:21 for a moment).
  const elapsed = (since: number) => Math.max(0, now - since) / 1000
  const left = Math.max(0, Math.round(session.seconds_left - elapsed(live.at)))
  const checkLeft =
    session.check && live.checkSeenAt !== null
      ? Math.max(0, Math.round(session.check.seconds - elapsed(live.checkSeenAt)))
      : null

  const slot = currentSlot(session, picked)
  const check = session.check
  // Her countdown is over: our server still takes a photo already on its way, and gives a
  // new pose on one of the next calls (every 3 seconds).
  const timeUp = check !== null && checkLeft === 0
  const total = session.slots.length
  const position = slot ? Number(slotNumber(session.slots, slot.code)) : total
  const codeShot = slot !== null && !session.code_photo_taken && slot.code === session.first_slot

  async function shoot() {
    if (!video.current || busy) return
    setBusy(true)
    setProblem(null)
    setSent(null)
    try {
      if (check) {
        const file = await takeFrame(video.current, `check-${check.number}.jpg`)
        taken()
        onSession(await cameraService.check(cameraKey, file))
        setSent(`Random check ${check.number} sent. Carry on with your photos.`)
      } else if (slot) {
        const file = await takeFrame(video.current, `${slot.code}.jpg`)
        taken()
        if (codeShot) {
          // The live test: a first photo without the code on paper went through.
          setConfirming({
            file,
            preview: typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : null,
          })
          return
        }
        await send(slot, file)
      }
    } catch (error) {
      await failed(error)
    } finally {
      setBusy(false)
    }
  }

  async function sendCodePhoto() {
    if (!confirming || !slot) return
    const { file } = confirming
    setConfirming(null)
    setBusy(true)
    setProblem(null)
    try {
      await send(slot, file)
    } catch (error) {
      await failed(error)
    } finally {
      setBusy(false)
    }
  }

  async function send(target: Slot, file: File) {
    const kept = await cameraService.shoot(cameraKey, target.code, file)
    const fresh = await cameraService.phone(cameraKey)
    // A random check due now comes straight away; otherwise she sees the stamped photo.
    setCaptured(
      fresh.check
        ? null
        : {
            slot: kept,
            preview: typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : null,
          },
    )
    // The photo she came to take stays chosen through the code photo, then the camera moves on.
    setPicked((chosen) => (chosen && chosen !== target.code ? chosen : null))
    setSample(false) // the next photo starts with the camera clear
    onSession(fresh)
  }

  async function failed(error: unknown) {
    if (isApiError(error) && error.status === 410) return onOver('session_over')
    if (isApiError(error) && error.status === 403) return onOver('session_over')
    setProblem(
      isApiError(error)
        ? error.message
        : error instanceof CameraUnavailable
          ? 'The camera didn’t give us a picture. Try again.'
          : 'We couldn’t send the photo. Check your connection and try again.',
    )
    if (isApiError(error) && error.status === 409) {
      onSession(await cameraService.phone(cameraKey).catch(() => session))
    }
  }

  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  const top = check
    ? `${position} of ${total} · Random check`
    : codeShot && slot
      ? `${position} of ${total} · ${slot.name} + code`
      : slot
        ? `${position} of ${total} · ${slot.name}`
        : 'All photos taken'

  return (
    <Screen>
      <video
        ref={video}
        playsInline
        muted
        autoPlay
        aria-label="Camera view"
        className="absolute inset-0 size-full object-cover"
      />
      <div
        ref={flashed}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 bg-white opacity-0"
      />
      {/* top bar */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),14px)]">
        <Link
          to={paths.sellBagPhotos(session.submission_id)}
          className="rounded-full bg-black/45 px-3.5 py-2 text-[14px] text-paper"
        >
          Close
        </Link>
        {session.code_photo_taken && !check && !confirming ? (
          <button
            type="button"
            onClick={() => setChoosing(true)}
            aria-label={`Choose a photo. Now: ${top}`}
            className={cn(
              monoLabel,
              'flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-2 text-paper',
            )}
          >
            {top}
            <svg aria-hidden viewBox="0 0 10 6" className="size-2.5 fill-none stroke-current">
              <path d="M1 1l4 4 4-4" strokeWidth="1.5" />
            </svg>
          </button>
        ) : (
          <p className={cn(monoLabel, 'rounded-full bg-black/45 px-3 py-2 text-paper')}>{top}</p>
        )}
        <button
          type="button"
          onClick={() => setHelping(true)}
          className="rounded-full bg-black/45 px-3.5 py-2 text-[14px] text-paper"
        >
          Help
        </button>
      </div>

      {/* the middle: code card, check, outline and hints */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-4 px-6">
        {check ? (
          <section
            aria-label="Random check"
            aria-live="assertive"
            className="w-full max-w-[340px] bg-espresso/95 px-5 py-5 text-paper"
          >
            <p className={cn(monoLabel, 'flex justify-between text-gold-soft')}>
              <span>Random check · {check.number} of 2</span>
              <span>0:{String(checkLeft ?? check.seconds).padStart(2, '0')}</span>
            </p>
            {timeUp ? (
              <>
                <p className="mt-3 font-serif text-[22px] leading-snug">Time’s up.</p>
                <p className="mt-3 text-[13px] text-paper/75">
                  We’ll give you a new pose in a few seconds. Have the bag ready.
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 font-serif text-[22px] leading-snug">{check.prompt}</p>
                <p className="mt-3 text-[13px] text-paper/75">
                  We choose this at random during your session, so photos can’t be prepared in
                  advance.
                </p>
              </>
            )}
          </section>
        ) : confirming ? (
          <CodeConfirm
            code={session.code}
            preview={confirming.preview}
            busy={busy}
            onYes={() => void sendCodePhoto()}
            onNo={() => setConfirming(null)}
          />
        ) : captured ? (
          <Captured
            captured={captured}
            onNext={() => setCaptured(null)}
            onAgain={() => {
              setPicked(captured.slot.code)
              setCaptured(null)
            }}
          />
        ) : slot ? (
          <>
            {codeShot && (
              <section
                aria-label="Your session code"
                className="w-full max-w-[300px] bg-paper px-5 py-4 text-ink"
              >
                <p className={cn(monoLabel, 'text-gold-deep')}>Your session code</p>
                <p className="mt-1 font-mono text-[34px] tracking-[0.2em]">{session.code}</p>
                <p className="mt-1 text-[13px] text-ink/80">
                  Write it and today’s date on paper. Put it next to the bag for this first photo.
                </p>
              </section>
            )}
            <div
              aria-hidden
              className="pointer-events-none aspect-[4/3] w-[78%] max-w-[420px] rounded-[18px] border-2 border-dashed border-paper/80"
            />
            {(light || slot.state === 'retake') && (
              <p
                role="status"
                className="max-w-[340px] rounded-[18px] bg-black/60 px-4 py-2 text-center text-[14px] text-paper"
              >
                {light === 'dark' ? (
                  'Too dark. Move nearer a window.'
                ) : light === 'bright' ? (
                  'Too bright. Step out of direct sun.'
                ) : (
                  <>
                    <strong className="block font-medium">
                      Photo {slotNumber(session.slots, slot.code)} needs another try.
                    </strong>
                    {retakeSentence(
                      slot.photo?.reason ?? null,
                      slot.name,
                      slot.photo?.message ?? null,
                      slot.code,
                    )}
                  </>
                )}
              </p>
            )}
            <p className="max-w-[320px] text-center text-[14px] text-paper drop-shadow">
              {slot.instructions}
            </p>
            {sample && (
              <div className="w-[180px] bg-paper p-2">
                <SlotSample
                  number={slotNumber(session.slots, slot.code)}
                  label={slot.name}
                  className="aspect-[126/145] w-full"
                />
                <p className="mt-2 text-[12px] text-ink">
                  {CLOSE_UP_TIPS[slot.code] ?? slot.instructions}
                </p>
              </div>
            )}
          </>
        ) : (
          <section className="w-full max-w-[340px] bg-paper px-5 py-5 text-ink">
            <h1 className="font-serif text-[26px]">All your photos are in.</h1>
            <p className="mt-2 text-[14px] text-ink/80">
              We’re checking them now. Continue on your computer, or open your checklist here.
            </p>
            <Link
              to={paths.sellBagPhotos(session.submission_id)}
              className="mt-4 inline-block text-[15px] underline underline-offset-4"
            >
              Open the checklist
            </Link>
          </section>
        )}
        {problem && (
          <p role="alert" className="max-w-[340px] bg-paper px-4 py-3 text-[14px] text-danger">
            {problem}
          </p>
        )}
      </div>

      {(busy || sent) && (
        <p
          role="status"
          className="relative z-10 mx-auto mb-1 flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-[14px] text-paper"
        >
          {busy && (
            <span
              aria-hidden
              className="size-3.5 animate-spin rounded-full border-2 border-paper/40 border-t-paper motion-reduce:animate-none"
            />
          )}
          {busy ? 'Sending your photo…' : sent}
        </p>
      )}

      {/* bottom: sample, shutter, live and time */}
      <div className="relative z-10 grid grid-cols-3 items-center px-6 pt-4 pb-[max(env(safe-area-inset-bottom),20px)]">
        <button
          type="button"
          onClick={() => setSample((shown) => !shown)}
          disabled={!slot || Boolean(check)}
          className="justify-self-start rounded-full bg-black/45 px-3.5 py-2 text-[14px] text-paper disabled:opacity-40"
        >
          {sample ? 'Hide sample' : 'Sample'}
        </button>
        <button
          type="button"
          onClick={() => void shoot()}
          disabled={!streaming || busy || Boolean(captured) || timeUp || (!slot && !check)}
          aria-label={
            check
              ? 'Take the random check'
              : slot
                ? `Take the ${slot.name.toLowerCase()} photo`
                : 'Take the photo'
          }
          className="size-[72px] justify-self-center rounded-full border-4 border-paper bg-paper/25 transition active:scale-95 disabled:opacity-40"
        />
        <p
          className={cn(
            monoLabel,
            'justify-self-end rounded-[14px] bg-black/45 px-3 py-1.5 text-right text-paper',
          )}
        >
          <span className="flex items-center justify-end gap-1.5">
            <span aria-hidden className="size-1.5 rounded-full bg-danger" />
            Live
          </span>
          <span className="block text-paper/80">{clock} left</span>
        </p>
      </div>

      {helping && <Help slot={slot} onClose={() => setHelping(false)} />}
      {choosing && (
        <ChooseSlot
          slots={session.slots}
          current={slot?.code ?? null}
          onChoose={(code) => {
            setPicked(code)
            setCaptured(null)
            setChoosing(false)
          }}
          onClose={() => setChoosing(false)}
        />
      )}
    </Screen>
  )
}

/** S4.4: the photo she just took, stamped, while we check it. */
function Captured({
  captured,
  onNext,
  onAgain,
}: {
  captured: { slot: Slot; preview: string | null }
  onNext: () => void
  onAgain: () => void
}) {
  const stamp = captured.slot.photo?.stamp ?? null
  return (
    <section aria-label="Photo taken" className="w-full max-w-[340px] bg-paper p-3 text-ink">
      <figure className="relative aspect-[4/3] overflow-hidden bg-sand">
        {captured.preview && (
          <img
            src={captured.preview}
            alt={`Your ${captured.slot.name.toLowerCase()} photo`}
            className="size-full object-cover"
          />
        )}
        {stamp && <Stamp text={stamp} />}
      </figure>
      <p className="mt-3 text-[14px]">
        <strong className="font-medium">{captured.slot.name}: sent.</strong> We’re checking it’s
        sharp, well lit and the right part of the bag. If it needs another try, we’ll say why on
        your checklist.
      </p>
      <div className="mt-3 flex items-center gap-5">
        <Button className="h-11 px-5" onClick={onNext}>
          Next photo
        </Button>
        <button
          type="button"
          onClick={onAgain}
          className="text-[14px] underline underline-offset-4"
        >
          Take it again
        </button>
      </div>
    </section>
  )
}

/** F20e: before the first photo is sent, she checks her code is in it. */
function CodeConfirm({
  code,
  preview,
  busy,
  onYes,
  onNo,
}: {
  code: string
  preview: string | null
  busy: boolean
  onYes: () => void
  onNo: () => void
}) {
  return (
    <section
      aria-label="Check your code is in the photo"
      className="w-full max-w-[340px] bg-paper p-3 text-ink"
    >
      <figure className="relative aspect-[4/3] overflow-hidden bg-sand">
        {preview && <img src={preview} alt="Your first photo" className="size-full object-cover" />}
      </figure>
      <p className="mt-3 font-serif text-[20px] leading-snug">
        Can you see <span className="font-mono tracking-[0.12em]">{code}</span> on your paper in
        this photo?
      </p>
      <p className="mt-1 text-[14px] text-muted">
        The code shows the photos are taken now, of the bag you have.
      </p>
      <div className="mt-3 flex items-center gap-5">
        <Button className="h-11 px-5" onClick={onYes} disabled={busy}>
          Yes, send it
        </Button>
        <button type="button" onClick={onNo} className="text-[14px] underline underline-offset-4">
          No, take it again
        </button>
      </div>
    </section>
  )
}

/** F20e: any photo, to take or redo (the live test: "Retake" opened on the next one instead). */
function ChooseSlot({
  slots,
  current,
  onChoose,
  onClose,
}: {
  slots: Slot[]
  current: string | null
  onChoose: (code: string) => void
  onClose: () => void
}) {
  const words = (slot: Slot) =>
    slot.state === 'ok'
      ? 'Done'
      : slot.state === 'checking'
        ? 'Checking'
        : slot.state === 'retake'
          ? slot.is_required
            ? 'Needs another try'
            : 'Optional · needs another try'
          : slot.is_required
            ? 'To take'
            : 'Optional'
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose a photo"
      className="absolute inset-0 z-20 flex items-end bg-black/50"
    >
      <div className="max-h-[80%] w-full overflow-y-auto bg-paper px-6 pt-6 pb-[max(env(safe-area-inset-bottom),24px)] text-ink">
        <h2 className="font-serif text-[24px]">Choose a photo</h2>
        <p className="mt-1 text-[14px] text-muted">Take one you haven’t yet, or redo one.</p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {slots.map((slot) => (
            <li key={slot.code}>
              <button
                type="button"
                onClick={() => onChoose(slot.code)}
                aria-current={slot.code === current ? 'true' : undefined}
                className="flex min-h-12 w-full items-center justify-between gap-4 py-2 text-left text-[15px]"
              >
                <span>
                  {slotNumber(slots, slot.code)} · {slot.name}
                </span>
                <span
                  className={cn(
                    'text-[13px]',
                    slot.state === 'retake' ? 'text-danger' : 'text-muted',
                    slot.code === current && 'font-medium text-ink',
                  )}
                >
                  {slot.code === current ? 'Now' : words(slot)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Button variant="outline" className="mt-5 h-11 w-full" onClick={onClose}>
          Back to the camera
        </Button>
      </div>
    </div>
  )
}

function Help({ slot, onClose }: { slot: Slot | null; onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Help"
      className="absolute inset-0 z-20 flex items-end bg-black/50"
    >
      <div className="max-h-[80%] w-full overflow-y-auto bg-paper px-6 pt-6 pb-[max(env(safe-area-inset-bottom),24px)] text-ink">
        {slot && (
          <>
            <h2 className="font-serif text-[24px]">{slot.name}</h2>
            <p className="mt-2 text-[15px]">{slot.instructions}</p>
            {CLOSE_UP_TIPS[slot.code] && (
              <p className="mt-2 text-[15px]">{CLOSE_UP_TIPS[slot.code]}</p>
            )}
          </>
        )}
        <ul className="mt-5 space-y-2 border-t border-line pt-4">
          {PHOTO_TIPS.map((tip) => (
            <li key={tip.title} className="text-[14px]">
              <span className="text-ink">{tip.title}</span>
              <span className="text-muted"> · {tip.body}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[14px] text-muted">
          Stuck? The concierge can help, or arrange a photo appointment with you.
        </p>
        <Button className="mt-5 h-11 w-full" onClick={onClose}>
          Back to the camera
        </Button>
      </div>
    </div>
  )
}

function OverScreen({ over, submissionId }: { over: Over; submissionId: string | null }) {
  const words: Record<Over, { title: string; body: string }> = {
    session_over: {
      title: 'This camera session has ended.',
      body: 'Your photos are kept. Start a new session on your computer and scan the new code.',
    },
    link_invalid: {
      title: 'This camera link isn’t valid.',
      body: 'Scan the code on your computer again.',
    },
    already_paired: {
      title: 'Another phone is the camera.',
      body: 'This session is already open on another phone. To use this one, end the session on your computer and start a new one.',
    },
    blocked: {
      title: 'Allow the camera.',
      body: 'Samwab photos are taken live, so we need your camera. In your browser’s settings for samwabluxury.com, allow the camera, then reload this page.',
    },
    none: {
      title: 'We can’t find a camera.',
      body: 'Open the link on a phone with a camera: scan the code on your computer with it. No smartphone? The concierge can arrange a photo appointment with you.',
    },
    unsupported: {
      title: 'This browser can’t open the camera.',
      body: 'Open the link in Safari or Chrome on your phone. No smartphone? The concierge can arrange a photo appointment with you.',
    },
    insecure: {
      title: 'This page can’t use the camera.',
      body: 'Open the link from the QR code on your computer: it starts with https://samwabluxury.com.',
    },
  }
  const shown = words[over]
  return (
    <Screen>
      <section className="m-auto w-full max-w-[360px] bg-paper px-6 py-7 text-ink">
        <p className={cn(monoLabel, 'text-gold-deep')}>Samwab camera</p>
        <h1 className="mt-3 font-serif text-[28px] leading-tight">{shown.title}</h1>
        <p className="mt-3 text-[15px] text-ink/85">{shown.body}</p>
        <Link
          to={submissionId ? paths.sellBagPhotos(submissionId) : routes.concierge}
          className="mt-5 inline-block text-[15px] underline underline-offset-4"
        >
          {submissionId ? 'Back to your photos' : 'Talk to the concierge'}
        </Link>
      </section>
    </Screen>
  )
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <main className="fixed inset-0 flex flex-col overflow-hidden bg-[#0d0807] text-paper">
      {children}
    </main>
  )
}

function readKey(token: string): string | null {
  try {
    return sessionStorage.getItem(KEY_PREFIX + token)
  } catch {
    return null
  }
}

function keepKey(token: string, key: string) {
  try {
    sessionStorage.setItem(KEY_PREFIX + token, key)
  } catch {
    // Private mode: pairing still works for this visit.
  }
}

function forgetKey(token: string) {
  try {
    sessionStorage.removeItem(KEY_PREFIX + token)
  } catch {
    // Nothing kept.
  }
}
