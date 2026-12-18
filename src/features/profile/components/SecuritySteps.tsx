import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { accountLink, checkPassword, PasswordMeter, useSession } from '@/features/account'
import { isApiError } from '@/shared/api'
import { Link, useLocation } from '@/shared/router'
import { cn } from '@/shared/lib/cn'
import {
  Button,
  buttonStyles,
  CheckIcon,
  Checkbox,
  CodeInput,
  Field,
  Sheet,
  TextInput,
} from '@/shared/ui'
import { describeDevice } from '../lib/device'
import { formatDay } from '../lib/format'
import { profileService, ReauthenticationRequired } from '../model/profileService'
import type { SignedInDevice } from '../model/types'

const explain = (error: unknown) =>
  isApiError(error) ? error.message : 'Something went wrong. Please try again.'

function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-6 grid grid-cols-2 gap-3">{children}</div>
}

const secondary = buttonStyles({
  variant: 'outline',
  size: 'lg',
  className: 'w-full md:h-10 md:text-xs',
})
const primary = 'w-full md:h-10 md:text-xs'

/**
 * Some changes need her password again (allauth asks after a few minutes). Shown in place of the
 * step; then the step carries on.
 */
function PasswordAgain({ onConfirmed }: { onConfirmed: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await profileService().confirmPassword(password)
      onConfirmed()
    } catch (caught) {
      setError(explain(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-2">
      <p>For your safety, enter your password to make this change.</p>
      <Field label="Your password" error={error} className="mt-4">
        <TextInput
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>
      <Button type="submit" size="lg" disabled={busy || !password} className={cn(primary, 'mt-5')}>
        {busy ? 'Checking…' : 'Continue'}
      </Button>
    </form>
  )
}

/** Runs a guarded change, asking for her password first when the API wants it. */
function useGuarded() {
  const [needsPassword, setNeedsPassword] = useState<(() => void) | null>(null)
  const run = async (action: () => Promise<void>, onError: (error: unknown) => void) => {
    try {
      await action()
    } catch (error) {
      if (error instanceof ReauthenticationRequired) {
        setNeedsPassword(() => () => {
          setNeedsPassword(null)
          void run(action, onError)
        })
      } else {
        onError(error)
      }
    }
  }
  return { needsPassword, run }
}

// --- Change password -----------------------------------------------------------------------------

export function ChangePasswordSheet({
  devices,
  onClose,
  onDone,
}: {
  devices: readonly SignedInDevice[]
  onClose: () => void
  onDone: () => void
}) {
  const { user } = useSession()
  const { pathname } = useLocation()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [signOutOthers, setSignOutOthers] = useState(false)
  const [errors, setErrors] = useState<{
    current?: string
    next?: string
    again?: string
    form?: string
  }>({})
  const [busy, setBusy] = useState(false)
  const strength = checkPassword(next, user?.email)
  const reset = accountLink(pathname, 'reset')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!strength.acceptable)
      return setErrors({ next: 'Choose a password that meets every rule below.' })
    if (next !== again) return setErrors({ again: 'The two new passwords don’t match.' })
    setBusy(true)
    setErrors({})
    try {
      await profileService().changePassword(current, next)
      const others = devices.filter((device) => !device.current).map((device) => device.id)
      if (signOutOthers && others.length > 0) await profileService().signOutDevices(others)
      onDone()
    } catch (error) {
      if (isApiError(error) && error.fieldErrors.current_password) {
        setErrors({ current: error.fieldErrors.current_password })
      } else if (isApiError(error) && error.fieldErrors.new_password) {
        setErrors({ next: error.fieldErrors.new_password })
      } else {
        setErrors({ form: explain(error) })
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet title="Change password" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <p>You’ll stay signed in here.</p>
        <div className="mt-4 space-y-4">
          <Field label="Current password" error={errors.current}>
            <TextInput
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
            />
          </Field>
          <div>
            <Field label="New password" error={errors.next}>
              <TextInput
                type="password"
                autoComplete="new-password"
                value={next}
                onChange={(event) => setNext(event.target.value)}
              />
            </Field>
            {next && <PasswordMeter strength={strength} />}
          </div>
          <Field label="Type it again" error={errors.again}>
            <TextInput
              type="password"
              autoComplete="new-password"
              value={again}
              onChange={(event) => setAgain(event.target.value)}
            />
          </Field>
          <Checkbox
            checked={signOutOthers}
            onChange={(event) => setSignOutOthers(event.target.checked)}
            className="min-h-11 items-center text-[15px] md:min-h-0 md:text-[11px]"
          >
            Sign me out on other devices
          </Checkbox>
        </div>
        {errors.form && (
          <p role="alert" className="mt-3 text-danger">
            {errors.form}
          </p>
        )}
        <Actions>
          <button type="button" onClick={onClose} className={secondary}>
            Cancel
          </button>
          <Button type="submit" size="lg" disabled={busy} className={primary}>
            {busy ? 'Changing…' : 'Change password'}
          </Button>
        </Actions>
        <Link
          to={reset.to}
          state={reset.state}
          className="mt-4 inline-flex min-h-11 items-center text-ink underline underline-offset-4 md:min-h-0"
        >
          Forgot it? Reset with a code
        </Link>
      </form>
    </Sheet>
  )
}

// --- Turn on two-step: 1 choose, 2 scan and confirm, 3 recovery codes, done -------------------

export function ChooseTwoStepSheet({
  onClose,
  onContinue,
}: {
  onClose: () => void
  onContinue: () => void
}) {
  return (
    <Sheet title="Turn on two-step" onClose={onClose}>
      <p>Each time you sign in on a new device, we’ll ask for a 6-digit code.</p>
      {/* Text messages wait for the owners' answer (question 16); the app is the only way now. */}
      <fieldset className="mt-5">
        <legend className="sr-only">How you get the code</legend>
        <label className="flex cursor-pointer gap-3 rounded-[4px] border-2 border-ink bg-white p-4">
          <input
            type="radio"
            name="method"
            defaultChecked
            className="mt-1 size-4 accent-espresso"
          />
          <span>
            <span className="block text-[17px] text-ink md:text-sm">Authenticator app</span>
            <span className="mt-1 block">
              Google Authenticator, 1Password or Authy. Works without signal. Recommended.
            </span>
          </span>
        </label>
      </fieldset>
      <Button size="lg" onClick={onContinue} className={cn(primary, 'mt-6')}>
        Continue
      </Button>
    </Sheet>
  )
}

/** "SMWB 4K7Q 2P9D X3LM": the key in groups of four, easier to type. */
const groupKey = (secret: string) => secret.match(/.{1,4}/g)?.join(' ') ?? secret

export function ScanSheet({
  onClose,
  onBack,
  onConfirmed,
}: {
  onClose: () => void
  onBack: () => void
  onConfirmed: () => void
}) {
  return (
    <Sheet title="Scan and confirm" onClose={onClose}>
      <TwoStepScan step="Step 2 of 3" onBack={onBack} onConfirmed={onConfirmed} />
    </Sheet>
  )
}

/**
 * Her real authenticator key, its QR code and the code check (allauth). Shared by the security
 * page and the seller sign-up (F20e: the sign-up had a picture of this that took any 6 digits).
 */
export function TwoStepScan({
  step,
  onBack,
  onConfirmed,
}: {
  step?: string
  onBack: () => void
  onConfirmed: () => void
}) {
  const [setup, setSetup] = useState<{ secret: string; url: string; qr: string | null } | null>(
    null,
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const guarded = useGuarded()

  useEffect(() => {
    let active = true
    profileService()
      .startTwoStep()
      .then(async (found) => {
        // Drawn here, in the browser: the key never goes to another service.
        const QRCode = await import('qrcode')
        const qr = await QRCode.toDataURL(found.url, { margin: 1, width: 192 }).catch(() => null)
        if (active) setSetup({ ...found, qr })
      })
      .catch((caught: unknown) => active && setLoadError(explain(caught)))
    return () => {
      active = false
    }
  }, [])

  function confirm(event: FormEvent) {
    event.preventDefault()
    if (code.length !== 6) return setError('Enter all 6 digits.')
    setBusy(true)
    setError(null)
    void guarded
      .run(
        async () => {
          await profileService().confirmTwoStep(code)
          onConfirmed()
        },
        (caught) => setError(explain(caught)),
      )
      .finally(() => setBusy(false))
  }

  return guarded.needsPassword ? (
    <PasswordAgain onConfirmed={guarded.needsPassword} />
  ) : (
    <form onSubmit={confirm}>
      {step && <p>{step}</p>}
      {loadError ? (
        <p role="alert" className="mt-4 text-danger">
          {loadError}
        </p>
      ) : !setup ? (
        <p aria-busy="true" className="mt-4">
          Making your key…
        </p>
      ) : (
        <>
          {setup.qr && (
            <img
              src={setup.qr}
              alt="QR code for your authenticator app"
              width={192}
              height={192}
              className="mt-4 size-48 border border-line-gold bg-white p-2"
            />
          )}
          <p className="mt-4 text-ink">Open your authenticator app and scan this.</p>
          {/* On a phone, scanning its own screen is impossible: open the app directly. */}
          <a
            href={setup.url}
            className={buttonStyles({
              variant: 'outline',
              size: 'lg',
              className: 'mt-3 w-full md:hidden',
            })}
          >
            Add to the authenticator app on this phone
          </a>
          <p className="mt-3">Can’t scan? Enter this key:</p>
          <p className="mt-1 flex flex-wrap items-center gap-3">
            <code className="font-mono text-[15px] tracking-wide text-ink md:text-xs">
              {groupKey(setup.secret)}
            </code>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(setup.secret).then(() => setCopied(true))
              }}
              className="min-h-11 text-ink underline underline-offset-4 md:min-h-0"
            >
              {copied ? 'Copied' : 'Copy key'}
            </button>
          </p>
          <p className="mt-5 text-ink">Type the 6-digit code it shows</p>
          <div className="mt-3">
            <CodeInput
              value={code}
              onChange={setCode}
              label="Code from the app"
              invalid={Boolean(error)}
            />
          </div>
          {error && (
            <p role="alert" className="mt-3 text-danger">
              {error}
            </p>
          )}
        </>
      )}
      <Actions>
        <button type="button" onClick={onBack} className={secondary}>
          Back
        </button>
        <Button type="submit" size="lg" disabled={busy || !setup} className={primary}>
          {busy ? 'Checking…' : 'Confirm'}
        </Button>
      </Actions>
    </form>
  )
}

export function RecoveryCodesSheet({
  fresh,
  onClose,
  onFinish,
}: {
  /** True: make a new set (the old codes stop working). False: the set made with two-step. */
  fresh: boolean
  onClose: () => void
  onFinish: () => void
}) {
  const { user } = useSession()
  const [codes, setCodes] = useState<string[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const guarded = useGuarded()

  useEffect(() => {
    void guarded.run(
      async () => {
        const service = profileService()
        setCodes(fresh ? await service.newRecoveryCodes() : await service.recoveryCodes())
      },
      (caught) => setError(explain(caught)),
    )
    // Once, when the sheet opens.
    // oxlint-disable-next-line react-hooks/exhaustive-deps, react/exhaustive-effect-dependencies
  }, [])

  function download() {
    if (!codes) return
    const text = [
      `Samwab recovery codes${user ? ` for ${user.email}` : ''}`,
      'Each code signs you in once if you lose your phone. Keep them somewhere safe.',
      '',
      ...codes,
      '',
    ].join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    link.download = 'samwab-recovery-codes.txt'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <Sheet title="Save your recovery codes" onClose={onClose} wide>
      {guarded.needsPassword ? (
        <PasswordAgain onConfirmed={guarded.needsPassword} />
      ) : (
        <>
          <p>
            {fresh ? 'Your old codes no longer work. ' : 'Step 3 of 3. '}If you lose your phone,
            each code gets you in once. Keep them somewhere safe, away from this device.
          </p>
          {error && (
            <p role="alert" className="mt-4 text-danger">
              {error}
            </p>
          )}
          {codes ? (
            <ul
              aria-label="Recovery codes"
              className="mt-4 grid gap-x-8 gap-y-3 rounded-[4px] bg-sand px-6 py-5 font-mono text-[17px] text-ink md:grid-cols-2 md:text-xs"
            >
              {codes.map((code) => (
                <li key={code}>{code}</li>
              ))}
            </ul>
          ) : (
            !error && (
              <p aria-busy="true" className="mt-4">
                Fetching your codes…
              </p>
            )
          )}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!codes}
              onClick={() => {
                void navigator.clipboard
                  ?.writeText(codes?.join('\n') ?? '')
                  .then(() => setCopied(true))
              }}
              className={secondary}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button type="button" disabled={!codes} onClick={download} className={secondary}>
              Download .txt
            </button>
          </div>
          <Checkbox
            checked={saved}
            onChange={(event) => setSaved(event.target.checked)}
            className="mt-4 min-h-11 items-center text-[15px] md:min-h-0 md:text-[11px]"
          >
            I’ve saved these codes
          </Checkbox>
          <Button
            size="lg"
            disabled={!saved || !codes}
            onClick={onFinish}
            className={cn(primary, 'mt-4')}
          >
            Finish
          </Button>
        </>
      )}
    </Sheet>
  )
}

export function TwoStepOnSheet({
  addedAt,
  onClose,
  sellingTo,
}: {
  addedAt: string | null
  onClose: () => void
  sellingTo: string
}) {
  return (
    <Sheet title="Two-step is on." onClose={onClose}>
      <p>
        From now on, a new device will ask for a code from your app. You can now set up selling and
        bidding.
      </p>
      <ul className="mt-4 space-y-2 rounded-[4px] bg-sand p-4 text-ink">
        <li className="flex items-center gap-2">
          <CheckIcon aria-hidden className="size-4" />
          Authenticator app added{addedAt ? ` · ${formatDay(addedAt)}` : ''}
        </li>
        <li className="flex items-center gap-2">
          <CheckIcon aria-hidden className="size-4" />
          Recovery codes saved
        </li>
        <li className="text-muted">You can swap phones or turn it off on this page.</li>
      </ul>
      <Actions>
        <button type="button" onClick={onClose} className={secondary}>
          Back to security
        </button>
        <Link to={sellingTo} className={buttonStyles({ size: 'lg', className: primary })}>
          Set up selling
        </Link>
      </Actions>
    </Sheet>
  )
}

export function TurnOffTwoStepSheet({
  onClose,
  onDone,
}: {
  onClose: () => void
  onDone: () => void
}) {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const guarded = useGuarded()

  function turnOff() {
    setBusy(true)
    setError(null)
    void guarded
      .run(
        async () => {
          await profileService().turnOffTwoStep()
          onDone()
        },
        (caught) => setError(explain(caught)),
      )
      .finally(() => setBusy(false))
  }

  return (
    <Sheet title="Turn off two-step?" onClose={onClose}>
      {guarded.needsPassword ? (
        <PasswordAgain onConfirmed={guarded.needsPassword} />
      ) : (
        <>
          <p>
            Signing in will only ask for your password, and your recovery codes stop working. You’ll
            need two-step again before you sell or bid. To move it to a new phone, turn it off here,
            then on again with the new phone.
          </p>
          {error && (
            <p role="alert" className="mt-3 text-danger">
              {error}
            </p>
          )}
          <Actions>
            <button type="button" onClick={onClose} className={secondary}>
              Keep it on
            </button>
            <Button size="lg" disabled={busy} onClick={turnOff} className={primary}>
              {busy ? 'Turning off…' : 'Turn off'}
            </Button>
          </Actions>
        </>
      )}
    </Sheet>
  )
}

export function SignOutOthersSheet({
  devices,
  onClose,
  onDone,
}: {
  devices: readonly SignedInDevice[]
  onClose: () => void
  onDone: () => void
}) {
  const others = devices.filter((device) => !device.current)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const names = others.map((device) => describeDevice(device.userAgent).label)
  const list =
    names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

  async function signOut() {
    setBusy(true)
    setError(null)
    try {
      await profileService().signOutDevices(others.map((device) => device.id))
      onDone()
    } catch (caught) {
      setError(explain(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet
      title={`Sign out of ${others.length} other ${others.length === 1 ? 'device' : 'devices'}?`}
      onClose={onClose}
    >
      <p>{list} will need your password again. You stay signed in here.</p>
      <p className="mt-3">If you don’t recognise one of them, change your password after this.</p>
      {error && (
        <p role="alert" className="mt-3 text-danger">
          {error}
        </p>
      )}
      <Actions>
        <button type="button" onClick={onClose} className={secondary}>
          Cancel
        </button>
        <Button size="lg" disabled={busy} onClick={() => void signOut()} className={primary}>
          {busy ? 'Signing out…' : 'Sign them out'}
        </Button>
      </Actions>
    </Sheet>
  )
}
