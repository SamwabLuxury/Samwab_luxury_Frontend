import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe, type Stripe } from '@stripe/stripe-js'
import { useState, type FormEvent } from 'react'
import { env } from '@/shared/config'
import { Button } from '@/shared/ui'

/** Loaded once, the first time a card step is shown. */
let stripePromise: Promise<Stripe | null> | undefined
function getStripe() {
  stripePromise ??= loadStripe(env.stripePublishableKey)
  return stripePromise
}

interface CardPaymentProps {
  /** The order's PaymentIntent secret, from POST /api/v1/orders/. */
  clientSecret: string
  payLabel: string
  /** Where Stripe sends her back after a redirect-based method (the order page). */
  returnUrl: string
  /** The card was accepted; the API marks the order paid once Stripe tells it. */
  onConfirmed: () => void
  disabled?: boolean
}

/**
 * Stripe's Payment Element for the order's PaymentIntent. The card is confirmed here in the
 * browser; it never touches Samwab's servers.
 */
export function CardPayment(props: CardPaymentProps) {
  if (!env.stripePublishableKey) {
    return (
      <p role="alert" className="text-[11px] text-danger">
        Card payments aren’t set up on this site yet (no Stripe publishable key). Please contact the
        concierge to complete your order.
      </p>
    )
  }

  return (
    <Elements
      stripe={getStripe()}
      options={{
        clientSecret: props.clientSecret,
        appearance: {
          theme: 'stripe',
          variables: {
            borderRadius: '2px',
            fontSizeBase: '13px',
            colorPrimary: '#2c1712',
            colorText: '#2a201c',
            colorDanger: '#a8321f',
          },
        },
      }}
    >
      <PaymentForm {...props} />
    </Elements>
  )
}

function PaymentForm({ payLabel, returnUrl, onConfirmed, disabled }: CardPaymentProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [paying, setPaying] = useState(false)
  const [problem, setProblem] = useState<string>()

  async function pay(event: FormEvent) {
    event.preventDefault()
    if (!stripe || !elements) return
    setPaying(true)
    setProblem(undefined)
    const result = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
      confirmParams: { return_url: returnUrl },
    })
    setPaying(false)
    // A declined card: she can try another while the hold lasts.
    if (result.error) {
      setProblem(result.error.message ?? 'Your card was declined. Please try another card.')
      return
    }
    onConfirmed()
  }

  return (
    <form onSubmit={(event) => void pay(event)}>
      <PaymentElement options={{ layout: 'tabs' }} />
      {problem && (
        <p role="alert" className="mt-3 text-[11px] text-danger">
          {problem}
        </p>
      )}
      <Button
        type="submit"
        className="mt-4 h-11 w-full"
        disabled={!stripe || !elements || paying || disabled}
      >
        {paying ? 'Paying…' : payLabel}
      </Button>
    </form>
  )
}
