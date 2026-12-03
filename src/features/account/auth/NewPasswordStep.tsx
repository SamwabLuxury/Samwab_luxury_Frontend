import { useState, type FormEvent, type ReactNode } from 'react'
import { Button, CheckIcon, Field, PasswordInput, TextInput } from '@/shared/ui'
import { checkPassword } from '../lib/passwordStrength'
import type { AuthError } from '../model/authService'
import { PasswordMeter } from './PasswordMeter'

interface NewPasswordStepProps {
  /** Whose password it is: checked against it, and offered to password managers. */
  email: string
  error: AuthError | null
  busy: boolean
  submitLabel: string
  onSubmit: (password: string) => void
  /** Small print under the button, e.g. the terms. */
  footnote?: ReactNode
}

/** A new password with its strength and rules, typed twice; the button waits until both pass. */
export function NewPasswordStep({
  email,
  error,
  busy,
  submitLabel,
  onSubmit,
  footnote,
}: NewPasswordStepProps) {
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const strength = checkPassword(password, email)
  const matches = repeat.length > 0 && repeat === password
  const mismatch = repeat.length > 0 && !password.startsWith(repeat)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (strength.acceptable && matches) onSubmit(password)
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
      {/* Lets password managers save the pair under the right email. */}
      <TextInput type="email" autoComplete="username" value={email} readOnly hidden aria-hidden />
      <div>
        <Field label="Password" error={error?.field === 'password' ? error.message : undefined}>
          <PasswordInput
            required
            autoFocus
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        {password && <PasswordMeter strength={strength} />}
      </div>
      <Field
        label="Confirm password"
        hint={
          matches ? (
            <span className="flex items-center gap-1 text-ink">
              <CheckIcon className="size-2.5 text-gold" /> Matches
            </span>
          ) : undefined
        }
        error={mismatch ? 'These don’t match yet.' : undefined}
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
      <Button
        type="submit"
        disabled={busy || !strength.acceptable || !matches}
        className="h-10 w-full"
      >
        {busy ? 'Saving…' : submitLabel}
      </Button>
      {footnote && <p className="text-[10px] leading-relaxed text-muted">{footnote}</p>}
    </form>
  )
}
