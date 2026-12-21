import { useState, type FormEvent } from 'react'
import { apiRequest, isApiError, type ApiError } from '@/shared/api'
import { Button, Field, TextButton, TextInput } from '@/shared/ui'

const ALLAUTH = '/_allauth/browser/v1'

export type ProofWay = 'password' | 'mfa'

/** How she can prove it's her, from the API's 403 `reauthentication_required` (E60). */
export function proofWays(error: ApiError): ProofWay[] {
  const ways = (['password', 'mfa'] as const).filter((way) => way in error.fieldErrors)
  return ways.length > 0 ? ways : ['password']
}

/** Her password or authenticator code again, to allauth: valid for the next few minutes. */
export async function proveItsHer(way: ProofWay, secret: string) {
  await apiRequest<unknown>(
    way === 'password' ? `${ALLAUTH}/auth/reauthenticate` : `${ALLAUTH}/mfa/reauthenticate`,
    { method: 'POST', body: way === 'password' ? { password: secret } : { code: secret } },
  )
}

interface Props {
  ways: readonly ProofWay[]
  /** She proved it: place the order again. */
  onConfirmed: () => void
  onCancel: () => void
}

/**
 * E60/F26: an order to an address that has never had a Samwab delivery asks for her password
 * (or her authenticator code) first, so a stolen signed-in phone can't send her pieces elsewhere.
 */
export function ConfirmItsYou({ ways, onConfirmed, onCancel }: Props) {
  const [way, setWay] = useState<ProofWay>(ways[0] ?? 'password')
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const other = ways.find((candidate) => candidate !== way)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      await proveItsHer(way, secret.trim())
      onConfirmed()
    } catch (failure) {
      setBusy(false)
      setError(
        isApiError(failure, 'network_error')
          ? failure.message
          : way === 'password'
            ? 'That password isn’t right. Try again.'
            : 'That code isn’t right. Use the newest code from your app.',
      )
    }
  }

  return (
    <form
      onSubmit={(event) => void submit(event)}
      aria-labelledby="confirm-its-you"
      className="mt-4 border border-line bg-white px-4 py-4"
    >
      <h2 id="confirm-its-you" className="font-serif text-[18px] leading-tight text-ink">
        Confirm it’s you
      </h2>
      <p className="mt-1.5 text-[12px] leading-relaxed text-ink/80">
        We haven’t delivered to this address for you before. For your safety,
        {way === 'password'
          ? ' enter your password to send your order there.'
          : ' enter the code from your authenticator app to send your order there.'}
      </p>
      <Field
        label={way === 'password' ? 'Your password' : 'Code from your app'}
        error={error}
        className="mt-3"
      >
        {way === 'password' ? (
          <TextInput
            type="password"
            autoComplete="current-password"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
          />
        ) : (
          <TextInput
            inputMode="numeric"
            autoComplete="one-time-code"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
          />
        )}
      </Field>
      <div className="mt-4 flex items-center gap-4">
        <Button type="submit" className="h-10 px-5" disabled={busy || secret.trim().length === 0}>
          {busy ? 'Checking…' : 'Confirm and continue'}
        </Button>
        <TextButton onClick={onCancel}>Cancel</TextButton>
      </div>
      {other && (
        <TextButton
          className="mt-3"
          onClick={() => {
            setWay(other)
            setSecret('')
            setError(undefined)
          }}
        >
          {other === 'mfa' ? 'Use my authenticator code instead' : 'Use my password instead'}
        </TextButton>
      )}
    </form>
  )
}
