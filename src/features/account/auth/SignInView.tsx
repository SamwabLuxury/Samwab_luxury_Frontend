import { useState, type FormEvent } from 'react'
import { Button, Field, PasswordInput, TextButton, TextInput } from '@/shared/ui'
import { SocialButtons } from '../components/SocialButtons'
import type { SessionUser } from '../data/session.mock'
import { AuthError } from '../model/authService'
import { useSession } from '../model/useSession'
import type { AccountMode } from './accountLink'
import { AuthPanel } from './AuthPanel'
import { CodeStep } from './CodeStep'
import { useAuthAction } from './useAuthAction'

interface SignInViewProps {
  initialEmail: string
  onSignedIn: (member: SessionUser) => void
  onSwitch: (mode: AccountMode, email: string) => void
  onClose: () => void
}

/**
 * "Sign in · Welcome back.": email and password, with ways to reset or join. Accounts with
 * two-step on are asked for their authenticator code next.
 */
export function SignInView({ initialEmail, onSignedIn, onSwitch, onClose }: SignInViewProps) {
  const { auth } = useSession()
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState('')
  const [twoStep, setTwoStep] = useState(false)
  const { error, setError, busy, run } = useAuthAction()
  const noAccount = error?.code === 'no_account'

  function submit(event: FormEvent) {
    event.preventDefault()
    if (noAccount) {
      onSwitch('join', email)
      return
    }
    void run(async () => {
      try {
        onSignedIn(await auth.signIn(email, password))
      } catch (caught) {
        if (caught instanceof AuthError && caught.code === 'two_step') {
          setTwoStep(true)
          return
        }
        throw caught
      }
    })
  }

  if (twoStep) {
    return (
      <AuthPanel
        title="Two-step sign-in"
        subtitle="Open your authenticator app and enter the 6-digit code it shows for Samwab."
        onClose={onClose}
      >
        <CodeStep
          error={error}
          busy={busy}
          submitLabel="Continue"
          onSubmit={(code) => void run(async () => onSignedIn(await auth.completeTwoStep(code)))}
          footer={
            <TextButton
              className="text-[10px]"
              onClick={() => {
                setError(null)
                setTwoStep(false)
              }}
            >
              Back to sign in
            </TextButton>
          }
        />
      </AuthPanel>
    )
  }

  const social = auth.socialSignIn
  return (
    <AuthPanel title="Sign in" subtitle="Welcome back." alert={error?.message} onClose={onClose}>
      <form onSubmit={submit} className="mt-5 space-y-3.5" noValidate>
        <Field label="Email">
          <TextInput
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            aria-invalid={error?.field === 'email' || undefined}
            onChange={(event) => {
              setEmail(event.target.value)
              if (noAccount) setError(null)
            }}
          />
        </Field>
        <div>
          <Field label="Password">
            <PasswordInput
              required
              autoComplete="current-password"
              value={password}
              aria-invalid={error?.field === 'password' || undefined}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <p className="mt-1.5 text-right">
            <TextButton className="text-[10px]" onClick={() => onSwitch('reset', email)}>
              Forgot password?
            </TextButton>
          </p>
        </div>
        <Button
          type="submit"
          disabled={busy || !email || (!noAccount && !password)}
          className="h-10 w-full"
        >
          {noAccount ? 'Create an account with this email' : busy ? 'Signing in…' : 'Continue'}
        </Button>
      </form>
      {social && (
        <SocialButtons
          onChoose={(provider) => void run(async () => onSignedIn(await social(provider)))}
        />
      )}
      <p className="mt-4 flex gap-1 text-[10px] text-muted">
        New to Samwab?
        <TextButton className="text-[10px]" onClick={() => onSwitch('join', email)}>
          Create an account
        </TextButton>
      </p>
    </AuthPanel>
  )
}
