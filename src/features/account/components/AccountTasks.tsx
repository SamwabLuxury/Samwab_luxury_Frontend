import { useState, type FormEvent, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useShipping } from '@/features/shipping'
import { Button, CodeInput, Field, TextButton, TextInput } from '@/shared/ui'
import type { AccountToast } from '../auth/AccountToast'
import { useAuthAction } from '../auth/useAuthAction'
import { useSession } from '../model/useSession'
import { MarketToggle } from './MarketToggle'

const CODE_LENGTH = 6

/**
 * What's left of signing up, at the top of My Vault: first "Verify your email" (when she chose
 * "Verify later"), then "Finish your profile" (name and market). Nothing once both are done.
 */
export function AccountTasks() {
  const { user } = useSession()
  const [later, setLater] = useState(false)
  if (!user) return null
  if (!user.emailVerified) return <VerifyEmailTask email={user.email} />
  if (user.needsProfile && !later) return <FinishProfileTask onLater={() => setLater(true)} />
  return null
}

function TaskBanner({
  eyebrow,
  title,
  body,
  icon,
  children,
}: {
  eyebrow: string
  title: string
  body: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      className="mb-8 grid gap-6 border border-line-gold bg-paper p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-6"
    >
      <div className="flex gap-4">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold-soft text-gold"
        >
          {icon}
        </span>
        <div>
          <p className="font-mono text-micro tracking-[0.16em] text-gold uppercase">{eyebrow}</p>
          <h2 className="mt-1 font-serif text-2xl font-normal">{title}</h2>
          <p className="mt-1 max-w-md text-[11px] leading-relaxed text-muted">{body}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

/** Navigates to the same page with a toast, e.g. "Email verified." */
function useConfirm() {
  const navigate = useNavigate()
  const location = useLocation()
  return (toast: AccountToast) =>
    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      preventScrollReset: true,
      state: { toast },
    })
}

function VerifyEmailTask({ email }: { email: string }) {
  const { auth, signIn } = useSession()
  const confirm = useConfirm()
  const [code, setCode] = useState('')
  const [resent, setResent] = useState(false)
  const { error, busy, run } = useAuthAction()

  function submit(event: FormEvent) {
    event.preventDefault()
    void run(async () => {
      signIn(await auth.verifyEmail(code))
      confirm({
        title: 'Email verified.',
        body: `Receipts and drop alerts will go to ${email}.`,
      })
    })
  }

  return (
    <TaskBanner
      eyebrow="One thing left"
      title="Verify your email"
      body={`Enter the 6-digit code we sent to ${email}. Receipts and drop alerts start once it’s verified.`}
      icon={<EnvelopeIcon />}
    >
      <form onSubmit={submit}>
        <div className="flex flex-wrap items-center gap-3">
          <CodeInput
            length={CODE_LENGTH}
            value={code}
            onChange={setCode}
            invalid={Boolean(error)}
            label="Verification code"
          />
          <Button type="submit" disabled={busy || code.length < CODE_LENGTH} className="h-11 px-6">
            Verify
          </Button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-[10px] text-danger">
            {error.message}
          </p>
        )}
        <p className="mt-2 flex gap-1 text-[10px] text-muted">
          {resent ? (
            'A new code is on its way.'
          ) : (
            <>
              Didn’t arrive?
              <TextButton
                className="text-[10px]"
                onClick={() => {
                  setCode('')
                  setResent(true)
                  void run(() => auth.resendCode())
                }}
              >
                Send a new code
              </TextButton>
            </>
          )}
        </p>
      </form>
    </TaskBanner>
  )
}

function FinishProfileTask({ onLater }: { onLater: () => void }) {
  const { auth, signIn } = useSession()
  const { destination, setDestination } = useShipping()
  const confirm = useConfirm()
  const [name, setName] = useState('')
  const [market, setMarket] = useState(destination)
  const { error, busy, run } = useAuthAction()

  function submit(event: FormEvent) {
    event.preventDefault()
    void run(async () => {
      setDestination(market)
      signIn(await auth.saveProfile({ name, shoppingFrom: market }))
      confirm({ title: 'Profile saved.', body: 'Your name now goes on receipts and passports.' })
    })
  }

  return (
    <TaskBanner
      eyebrow="Almost done"
      title="Finish your profile"
      body="Your name goes on receipts and passports. Your market sets the currency you see."
      icon={<PersonIcon />}
    >
      <form onSubmit={submit} className="grid items-end gap-3 sm:grid-cols-[minmax(0,14rem)_auto]">
        <Field label="Name" error={error?.message}>
          <TextInput
            required
            autoComplete="name"
            placeholder="First and last name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <MarketToggle value={market} onChange={setMarket} />
        <div className="flex items-center gap-4 sm:col-span-2">
          <Button type="submit" disabled={busy || !name.trim()} className="h-9 px-6">
            Save
          </Button>
          <TextButton className="text-[11px]" onClick={onLater}>
            Later
          </TextButton>
        </div>
      </form>
    </TaskBanner>
  )
}

function EnvelopeIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
    >
      <rect x="2" y="3.5" width="12" height="9" rx="1" />
      <path d="m2.5 4.5 5.5 4.5 5.5-4.5" strokeLinejoin="round" />
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
    >
      <circle cx="8" cy="5.5" r="2.5" />
      <path d="M3 13.5c.8-2.4 2.7-3.5 5-3.5s4.2 1.1 5 3.5" strokeLinecap="round" />
    </svg>
  )
}
