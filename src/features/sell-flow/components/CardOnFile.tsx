import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe, type Stripe } from '@stripe/stripe-js'
import { useEffect, useState, type FormEvent } from 'react'
import { env } from '@/shared/config'
import { Button } from '@/shared/ui'
import { payoutService } from '../model/service'

/** Loaded once, the first time a card form is shown. */
let stripePromise: Promise<Stripe | null> | undefined
function getStripe() {
  stripePromise ??= loadStripe(env.stripePublishableKey)
  return stripePromise
}

interface CardOnFileProps {
  /** Where Stripe sends her back if her bank asks her to confirm the card on its own page. */
  returnUrl: string
  /** Stripe saved the card: the id of the SetupIntent she confirmed. */
  onSaved: (setupIntentId: string) => Promise<void>
  onCancel: () => void
}

const problemText = 'mt-3 text-[14px] text-danger'

/**
 * S13's card for the failed-sale fee: Stripe's own card form, so the number never reaches
 * Samwab. In development (no Stripe) a test card is saved instead.
 */
export function CardOnFile(props: CardOnFileProps) {
  const [attempt, setAttempt] = useState(0)
  if (payoutService.cards === 'placeholder') return <TestCard {...props} />
  return <StripeCard key={attempt} {...props} retry={() => setAttempt((count) => count + 1)} />
}

function StripeCard({ retry, ...props }: CardOnFileProps & { retry: () => void }) {
  const [secret, setSecret] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    payoutService.startCard().then(
      (found) => active && setSecret(found),
      () => active && setFailed(true),
    )
    return () => {
      active = false
    }
  }, [])

  if (!env.stripePublishableKey) {
    return (
      <p role="alert" className={problemText}>
        Cards can’t be saved on this site yet (no Stripe publishable key). Please contact the
        concierge.
      </p>
    )
  }
  if (failed) {
    return (
      <div role="alert" className="mt-4 text-[14px] text-danger">
        We couldn’t reach Stripe to add your card.{' '}
        <button type="button" className="underline underline-offset-4" onClick={retry}>
          Try again
        </button>
      </div>
    )
  }
  if (!secret) {
    return (
      <p role="status" className="mt-4 text-[14px] text-ink/80">
        Opening Stripe’s card form…
      </p>
    )
  }
  return (
    <Elements
      stripe={getStripe()}
      options={{
        clientSecret: secret,
        appearance: {
          theme: 'stripe',
          variables: {
            borderRadius: '2px',
            fontSizeBase: '15px',
            colorPrimary: '#2c1712',
            colorText: '#2a201c',
            colorDanger: '#a8321f',
          },
        },
      }}
    >
      <StripeCardForm {...props} />
    </Elements>
  )
}

function StripeCardForm({ returnUrl, onSaved, onCancel }: CardOnFileProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string>()

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!stripe || !elements) return
    setSaving(true)
    setProblem(undefined)
    const result = await stripe.confirmSetup({
      elements,
      redirect: 'if_required',
      confirmParams: { return_url: returnUrl },
    })
    if (result.error) {
      setSaving(false)
      setProblem(result.error.message ?? 'Your card couldn’t be saved. Please try another card.')
      return
    }
    try {
      await onSaved(result.setupIntent.id)
    } catch {
      setSaving(false)
      setProblem('Stripe saved your card, but we couldn’t confirm it. Reload the page to see it.')
    }
  }

  return (
    <form className="mt-4" onSubmit={(event) => void save(event)}>
      <PaymentElement
        options={{ layout: 'tabs', wallets: { applePay: 'never', googlePay: 'never' } }}
      />
      {problem && (
        <p role="alert" className={problemText}>
          {problem}
        </p>
      )}
      <div className="mt-4 flex items-center gap-5">
        <Button type="submit" className="h-11 px-5" disabled={!stripe || !elements || saving}>
          {saving ? 'Saving your card…' : 'Save card'}
        </Button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 text-[15px] underline underline-offset-4 md:text-[14px]"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

/** Development only: no Stripe, so a test card stands in for her card. */
function TestCard({ onSaved, onCancel }: CardOnFileProps) {
  const [saving, setSaving] = useState(false)
  return (
    <div className="mt-4">
      <p className="rounded-[2px] bg-sand px-4 py-3 text-[14px] text-ink/80">
        Placeholder data: Stripe’s card form appears here on the live site. This saves a test Visa
        card.
      </p>
      <div className="mt-4 flex items-center gap-5">
        <Button
          className="h-11 px-5"
          disabled={saving}
          onClick={() => {
            setSaving(true)
            void onSaved('seti_placeholder').finally(() => setSaving(false))
          }}
        >
          {saving ? 'Saving your card…' : 'Save card'}
        </Button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 text-[15px] underline underline-offset-4 md:text-[14px]"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
