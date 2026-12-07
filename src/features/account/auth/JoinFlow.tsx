import { withName } from '@/shared/lib/text'
import { useState, type FormEvent } from 'react'
import { Link } from '@/shared/router'
import { routes } from '@/shared/config'
import { Button, Field, TextButton, TextInput } from '@/shared/ui'
import { SocialButtons } from '../components/SocialButtons'
import type { SessionUser } from '../data/session.mock'
import { useSession } from '../model/useSession'
import type { AccountMode } from './accountLink'
import type { AccountToast } from './AccountToast'
import { AuthPanel } from './AuthPanel'
import { CodeStep } from './CodeStep'
import { NewPasswordStep } from './NewPasswordStep'
import { useAuthAction } from './useAuthAction'

interface JoinFlowProps {
  initialEmail: string
  onJoined: (member: SessionUser, toast: AccountToast) => void
  onSwitch: (mode: AccountMode, email: string) => void
  onClose: () => void
}

type Step = 'email' | 'code' | 'password'
const stepNumbers: Record<Step, number> = { email: 1, code: 2, password: 3 }

/** The welcome on the page she joined from; a nudge to verify if she chose “Verify later”. */
const welcomeFor = (member: SessionUser): AccountToast =>
  member.emailVerified
    ? { title: 'Welcome to Samwab.', body: 'Your account is ready.' }
    : {
        title: 'Welcome to Samwab.',
        body: 'Your email isn’t verified yet.',
        action: { label: 'Verify now', to: routes.myVault },
      }

/**
 * "Join Samwab", in three steps: the email, its code (or "Verify later"), then a password.
 * Name and market are asked for afterwards, in My Vault.
 */
export function JoinFlow({ initialEmail, onJoined, onSwitch, onClose }: JoinFlowProps) {
  const { auth } = useSession()
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState(initialEmail)
  const { error, setError, busy, run } = useAuthAction()
  const taken = error?.code === 'email_taken'

  /**
   * The account exists (and she is signed in) from step 1, so closing later keeps her signed in;
   * what's left waits in My Vault.
   */
  const close = () => {
    if (step === 'email') {
      onClose()
      return
    }
    void run(async () => {
      const member = await auth.restore()
      if (member) onJoined(member, welcomeFor(member))
      else onClose()
    })
  }
  const panel = { step: { current: stepNumbers[step], total: 3 }, onClose: close }

  function submitEmail(event: FormEvent) {
    event.preventDefault()
    if (taken) {
      onSwitch('sign-in', email)
      return
    }
    void run(async () => {
      await auth.startSignUp(email)
      setStep('code')
    })
  }

  const social = auth.socialSignIn
  const joinWith = social
    ? (provider: 'apple' | 'google') =>
        void run(async () => {
          const member = await social(provider)
          onJoined(member, {
            title: `${withName('Welcome to Samwab', member.firstName)}.`,
            body: `Signed up with ${provider === 'google' ? 'Google' : 'Apple'} as ${member.email}.`,
          })
        })
    : null

  if (step === 'code') {
    return (
      <AuthPanel
        {...panel}
        title="Check your email"
        subtitle={`Enter the 6-digit code we sent to ${email}.`}
      >
        <CodeStep
          error={error}
          busy={busy}
          submitLabel="Confirm"
          onSubmit={(code) =>
            void run(async () => {
              await auth.confirmEmail(code)
              setStep('password')
            })
          }
          onResend={() => run(() => auth.resendCode())}
          onLater={
            auth.canVerifyLater
              ? () => {
                  setError(null)
                  setStep('password')
                }
              : undefined
          }
        />
      </AuthPanel>
    )
  }

  if (step === 'password') {
    return (
      <AuthPanel
        {...panel}
        title="Create a password"
        subtitle={`You’ll sign in with ${email} and this password.`}
      >
        <NewPasswordStep
          email={email}
          error={error}
          busy={busy}
          submitLabel="Create account"
          onSubmit={(password) =>
            void run(async () => {
              const member = await auth.createAccount(password)
              onJoined(member, welcomeFor(member))
            })
          }
        />
      </AuthPanel>
    )
  }

  return (
    <AuthPanel
      {...panel}
      title={taken ? 'Welcome back?' : 'Join Samwab'}
      subtitle={
        taken
          ? 'Looks like you’ve been here before.'
          : 'Buy from the drops, follow every order and keep every piece’s papers in one place.'
      }
    >
      <form onSubmit={submitEmail} className="mt-5 space-y-3.5" noValidate>
        <Field label="Email" error={error?.field === 'email' ? error.message : undefined}>
          <TextInput
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error?.field === 'email') setError(null)
            }}
          />
        </Field>
        {error && !error.field && (
          <p role="alert" className="text-[11px] text-danger">
            {error.message}
          </p>
        )}
        <Button type="submit" disabled={busy || !email} className="h-10 w-full">
          {taken ? 'Sign in instead' : busy ? 'Sending a code…' : 'Continue'}
        </Button>
        {/* The account is created at this step, so this is where the terms are agreed. */}
        {!taken && (
          <p className="text-[10px] leading-relaxed text-muted">
            By creating an account you agree to the{' '}
            <Link to={routes.terms} target="_blank" className="underline underline-offset-2">
              Terms
            </Link>{' '}
            and the Privacy policy.
          </p>
        )}
      </form>
      {joinWith && <SocialButtons onChoose={joinWith} />}
      <p className="mt-4 flex gap-1 text-[10px] text-muted">
        Already a member?
        <TextButton className="text-[10px]" onClick={() => onSwitch('sign-in', email)}>
          Sign in
        </TextButton>
      </p>
    </AuthPanel>
  )
}
