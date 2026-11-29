import { useState, type FormEvent } from 'react'
import { Button, Field, PasswordInput, TextInput } from '@/shared/ui'
import { MIN_PASSWORD_LENGTH, type AuthError } from '../model/authService'

interface PasswordStepProps {
  email: string
  error: AuthError | null
  busy: boolean
  onSubmit: (password: string) => void
}

/** Step 3: with the email confirmed, she chooses the password she'll sign in with. */
export function PasswordStep({ email, error, busy, onSubmit }: PasswordStepProps) {
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [tried, setTried] = useState(false)

  const tooShort = password.length < MIN_PASSWORD_LENGTH
  const mismatch = repeat !== password

  function submit(event: FormEvent) {
    event.preventDefault()
    setTried(true)
    if (!tooShort && !mismatch) onSubmit(password)
  }

  const passwordError =
    error?.field === 'password'
      ? error.message
      : tried && tooShort
        ? `Use at least ${MIN_PASSWORD_LENGTH} characters.`
        : undefined

  return (
    <>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Your email is confirmed. Choose the password you’ll sign in with.
      </p>
      <form onSubmit={submit} className="mt-5 space-y-3.5" noValidate>
        {/* Lets password managers save the pair under the right email. */}
        <TextInput type="email" autoComplete="username" value={email} readOnly hidden aria-hidden />
        <Field
          label="Password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters. A short phrase is easiest to remember.`}
          error={passwordError}
        >
          <PasswordInput
            required
            autoFocus
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Field
          label="Confirm password"
          error={tried && !tooShort && mismatch ? 'The passwords don’t match.' : undefined}
        >
          <PasswordInput
            required
            autoComplete="new-password"
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
          />
        </Field>
        {error && error.field !== 'password' && (
          <p role="alert" className="text-[11px] text-danger">
            {error.message}
          </p>
        )}
        <Button type="submit" disabled={busy || !password || !repeat} className="h-10 w-full">
          {busy ? 'Saving…' : 'Continue'}
        </Button>
      </form>
    </>
  )
}
