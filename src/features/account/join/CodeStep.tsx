import { useState, type FormEvent } from 'react'
import { Button, CodeInput, TextButton } from '@/shared/ui'
import type { AuthError } from '../model/authService'

const CODE_LENGTH = 6

interface CodeStepProps {
  email: string
  error: AuthError | null
  busy: boolean
  onSubmit: (code: string) => void
  onResend: () => void
}

/** Step 2: the 6-digit code emailed to confirm the address. */
export function CodeStep({ email, error, busy, onSubmit, onResend }: CodeStepProps) {
  const [code, setCode] = useState('')
  const [resent, setResent] = useState(false)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (code.length === CODE_LENGTH) onSubmit(code)
  }

  return (
    <>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Enter the {CODE_LENGTH}-digit code we sent to {email}.
      </p>
      <form onSubmit={submit} className="mt-5">
        <CodeInput length={CODE_LENGTH} value={code} onChange={setCode} invalid={Boolean(error)} />
        {error && (
          <p role="alert" className="mt-2 text-[10px] text-danger">
            {error.message}
          </p>
        )}
        <Button
          type="submit"
          disabled={busy || code.length < CODE_LENGTH}
          className="mt-5 h-10 w-full"
        >
          {busy ? 'Checking…' : 'Confirm'}
        </Button>
      </form>
      <p className="mt-4 flex gap-1 text-[10px] text-muted">
        {resent ? (
          'A new code is on its way.'
        ) : (
          <>
            Didn’t arrive?
            <TextButton
              onClick={() => {
                setCode('')
                setResent(true)
                onResend()
              }}
            >
              Send a new code
            </TextButton>
          </>
        )}
      </p>
    </>
  )
}
