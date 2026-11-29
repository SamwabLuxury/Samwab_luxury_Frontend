import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Button, CheckIcon, Checkbox, TextButton } from '@/shared/ui'
import { SIGNUP_HOUSES } from '../data/houses'
import type { JoinChoices } from '../model/authService'

interface InterestsStepProps {
  busy: boolean
  error: string | null
  onSubmit: (choices: JoinChoices) => void
}

/** Step 4: houses to hear about (optional), the terms, and drop emails. */
export function InterestsStep({ busy, error, onSubmit }: InterestsStepProps) {
  const [houses, setHouses] = useState<readonly string[]>([])
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [marketing, setMarketing] = useState(false)
  const [tried, setTried] = useState(false)

  const toggle = (house: string) =>
    setHouses((current) =>
      current.includes(house) ? current.filter((item) => item !== house) : [...current, house],
    )

  function finish(chosen: readonly string[]) {
    setTried(true)
    if (termsAccepted) onSubmit({ houses: chosen, marketing, termsAccepted })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    finish(houses)
  }

  return (
    <>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Optional. We’ll tell you when these houses appear in a drop.
      </p>
      <form onSubmit={submit} className="mt-4">
        <ul aria-label="Houses" className="flex flex-wrap gap-1.5">
          {SIGNUP_HOUSES.map((house) => {
            const chosen = houses.includes(house)
            return (
              <li key={house}>
                <button
                  type="button"
                  aria-pressed={chosen}
                  onClick={() => toggle(house)}
                  className={cn(
                    'flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] transition-colors',
                    chosen
                      ? 'border-espresso bg-espresso text-cream'
                      : 'border-line bg-white text-ink hover:border-ink',
                  )}
                >
                  {chosen && <CheckIcon className="size-2.5" />}
                  {house}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="mt-5 space-y-2.5 border-t border-line pt-4">
          <Checkbox
            checked={termsAccepted}
            onChange={(event) => setTermsAccepted(event.target.checked)}
            aria-invalid={tried && !termsAccepted ? true : undefined}
          >
            I agree to the{' '}
            <Link to={routes.terms} target="_blank" className="underline underline-offset-2">
              Terms
            </Link>{' '}
            and the Privacy notice.
          </Checkbox>
          {tried && !termsAccepted && (
            <p role="alert" className="pl-6 text-[10px] text-danger">
              Please agree to the Terms to create your account.
            </p>
          )}
          <Checkbox checked={marketing} onChange={(event) => setMarketing(event.target.checked)}>
            Email me when a new drop goes live
          </Checkbox>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-[11px] text-danger">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy} className="mt-5 h-10 w-full">
          {busy ? 'Creating…' : 'Create my account'}
        </Button>
      </form>
      <p className="mt-3 text-center">
        <TextButton className="text-[10px]" onClick={() => finish([])}>
          Skip the houses
        </TextButton>
      </p>
    </>
  )
}
