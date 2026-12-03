import { useState, type FormEvent, type ReactNode } from 'react'
import { Button, CodeInput, TextButton } from '@/shared/ui'
import { DEFAULT_RESEND_SECONDS, type AuthError } from '../model/authService'
import { useCooldown } from './useCooldown'

const CODE_LENGTH = 6

interface CodeStepProps {
  error: AuthError | null
  busy: boolean
  submitLabel: string
  onSubmit: (code: string) => void
  /**
   * Sends another code; may resolve to the seconds before the next one is allowed (the API
   * says). Leave out where no new code can be sent, e.g. an authenticator app's code.
   */
  onResend?: (() => Promise<number | void>) | undefined
  /** "Verify later": carry on without the code. */
  onLater?: (() => void) | undefined
  /** Under the buttons, e.g. "Back to sign in". */
  footer?: ReactNode
}

/** The six boxes for an emailed code, with a wait before another code can be sent. */
export function CodeStep({
  error,
  busy,
  submitLabel,
  onSubmit,
  onResend,
  onLater,
  footer,
}: CodeStepProps) {
  const [code, setCode] = useState('')
  const cooldown = useCooldown(DEFAULT_RESEND_SECONDS)
  const canResend = cooldown.left === 0 || error !== null

  function submit(event: FormEvent) {
    event.preventDefault()
    if (code.length === CODE_LENGTH) onSubmit(code)
  }

  async function resend() {
    if (!onResend) return
    setCode('')
    cooldown.restart()
    const wait = await onResend()
    if (typeof wait === 'number') cooldown.restart(wait)
  }

  return (
    <form onSubmit={submit} className="mt-5">
      <CodeInput length={CODE_LENGTH} value={code} onChange={setCode} invalid={Boolean(error)} />
      {error && (
        <p role="alert" className="mt-2 text-[10px] text-danger">
          {error.message}
        </p>
      )}
      {onResend && (
        <p className="mt-2 flex gap-1 text-[10px] text-muted">
          {canResend ? (
            <TextButton className="text-[10px]" onClick={() => void resend()}>
              Send a new code
            </TextButton>
          ) : (
            <span>Didn’t arrive? Send a new code in {cooldown.label}</span>
          )}
        </p>
      )}

      <Button
        type="submit"
        disabled={busy || code.length < CODE_LENGTH}
        className="mt-5 h-10 w-full"
      >
        {busy ? 'Checking…' : submitLabel}
      </Button>
      {onLater && (
        <>
          <Button variant="outline" className="mt-2 h-10 w-full" onClick={onLater}>
            Verify later
          </Button>
          <p className="mt-3 text-[10px] text-muted">
            You can keep going and verify any time from your account.
          </p>
        </>
      )}
      {footer && <div className="mt-4 text-[10px]">{footer}</div>}
    </form>
  )
}
