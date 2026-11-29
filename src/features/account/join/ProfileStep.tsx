import { useState, type FormEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button, Field, TextInput } from '@/shared/ui'
import type { Profile, ShoppingFrom } from '../model/authService'

const markets: Record<ShoppingFrom, { label: string; note: string }> = {
  international: {
    label: 'International · USD',
    note: 'Prices in US dollars. Pay by card, Apple Pay or Google Pay. Send your own courier.',
  },
  nigeria: {
    label: 'Nigeria · USD',
    note: 'Prices in US dollars. Pay by card, Apple Pay or Google Pay. Send your own courier. Pieces marked “Available worldwide” can be delivered to Nigeria.',
  },
}

interface ProfileStepProps {
  initial: Profile
  /** Set when the account came from Google or Apple: names were filled in from there. */
  socialEmail?: { provider: string; email: string } | undefined
  busy: boolean
  /** Why saving failed, if it did. */
  error: string | null
  onSubmit: (profile: Profile) => void
}

/** Step 3: names, and where she shops from (decides what can be delivered). */
export function ProfileStep({ initial, socialEmail, busy, error, onSubmit }: ProfileStepProps) {
  const [profile, setProfile] = useState(initial)
  const update = (patch: Partial<Profile>) => setProfile((current) => ({ ...current, ...patch }))

  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit(profile)
  }

  return (
    <>
      {socialEmail && (
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Signed in with {socialEmail.provider} as {socialEmail.email}. We used your name from{' '}
          {socialEmail.provider}; change it if you like.
        </p>
      )}
      <form onSubmit={submit} className="mt-5">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name">
            <TextInput
              required
              autoComplete="given-name"
              value={profile.firstName}
              onChange={(event) => update({ firstName: event.target.value })}
            />
          </Field>
          <Field label="Last name">
            <TextInput
              required
              autoComplete="family-name"
              value={profile.lastName}
              onChange={(event) => update({ lastName: event.target.value })}
            />
          </Field>
        </div>

        <fieldset className="mt-5">
          <legend className="text-[11px] font-medium text-ink">Shopping from</legend>
          <div className="mt-2 grid grid-cols-2 rounded-full bg-sand p-0.5">
            {(Object.keys(markets) as ShoppingFrom[]).map((market) => (
              <label
                key={market}
                className={cn(
                  'rounded-full py-1.5 text-center text-[10px] transition-colors',
                  profile.shoppingFrom === market
                    ? 'border border-ink bg-white text-ink'
                    : 'border border-transparent text-muted hover:text-ink',
                )}
              >
                <input
                  type="radio"
                  name="shopping-from"
                  value={market}
                  checked={profile.shoppingFrom === market}
                  onChange={() => update({ shoppingFrom: market })}
                  className="sr-only"
                />
                {markets[market].label}
              </label>
            ))}
          </div>
          <p className="mt-2.5 text-[10px] leading-relaxed text-muted">
            {markets[profile.shoppingFrom].note}
          </p>
        </fieldset>

        {error && (
          <p role="alert" className="mt-3 text-[11px] text-danger">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={busy || !profile.firstName.trim() || !profile.lastName.trim()}
          className="mt-5 h-10 w-full"
        >
          Continue
        </Button>
      </form>
    </>
  )
}
