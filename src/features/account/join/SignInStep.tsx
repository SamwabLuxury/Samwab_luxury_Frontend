import { useState, type FormEvent } from 'react'
import { Button, Field, PasswordInput, TextButton, TextInput } from '@/shared/ui'
import type { AuthError } from '../model/authService'

interface SignInStepProps {
  email: string
  error: AuthError | null
  busy: boolean
  onSubmit: (password: string) => void
  onBack: () => void
}

/** "Sign in instead": the email already has an account, so ask for its password here. */
export function SignInStep({ email, error, busy, onSubmit, onBack }: SignInStepProps) {
  const [password, setPassword] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit(password)
  }

  return (
    <>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Sign in and you’ll stay on this page.
      </p>
      <form onSubmit={submit} className="mt-5 space-y-3.5" noValidate>
        <Field label="Email">
          <TextInput type="email" value={email} readOnly autoComplete="email" />
        </Field>
        <Field label="Password" error={error ? error.message : undefined}>
          <PasswordInput
            required
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Button type="submit" disabled={busy || !password} className="h-10 w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p className="mt-4 text-[10px] text-muted">
        <TextButton onClick={onBack}>Use a different email</TextButton>
      </p>
    </>
  )
}
