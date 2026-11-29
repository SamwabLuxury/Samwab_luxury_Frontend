import type { FormEvent, ReactNode } from 'react'
import { Button, Field, TextInput } from '@/shared/ui'
import { SocialButtons } from '../components/SocialButtons'
import type { AuthError } from '../model/authService'

interface AccountStepProps {
  email: string
  onEmailChange: (email: string) => void
  /** The refusal from the last try, e.g. an email that already has an account. */
  error: AuthError | null
  busy: boolean
  onSubmit: () => void
  /** "Sign in instead", when the email already has an account. */
  onSignInInstead: () => void
  onSocial: ((provider: 'apple' | 'google') => void) | null
  signInLink: ReactNode
}

/** Step 1: the email to confirm. Becomes "Welcome back?" when it already has an account. */
export function AccountStep({
  email,
  onEmailChange,
  error,
  busy,
  onSubmit,
  onSignInInstead,
  onSocial,
  signInLink,
}: AccountStepProps) {
  const taken = error?.code === 'email_taken'

  function submit(event: FormEvent) {
    event.preventDefault()
    if (taken) onSignInInstead()
    else onSubmit()
  }

  return (
    <>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        {taken
          ? 'This email already has an account. Sign in with your password and we’ll keep you on this page.'
          : 'Buy from the drops, follow every order and keep each passport in one place.'}
      </p>
      <form onSubmit={submit} className="mt-5 space-y-3.5" noValidate>
        <Field label="Email" error={error?.field === 'email' ? error.message : undefined}>
          <TextInput
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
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
      </form>
      {onSocial && <SocialButtons onChoose={onSocial} />}
      <p className="mt-4 flex gap-1 text-[10px] text-muted">Already a member? {signInLink}</p>
    </>
  )
}
