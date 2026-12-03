import { useState, type FormEvent } from 'react'
import { buttonStyles, Eyebrow, Price, RadioGroup, type Choice } from '@/shared/ui'

export type DeliveryMethod = 'collect' | 'courier'

const deliveryOptions: readonly Choice<DeliveryMethod>[] = [
  { value: 'collect', label: 'Collect from the vault' },
  { value: 'courier', label: 'Send your own courier' },
]

interface BagSummaryProps {
  subtotal: number
  currency?: string
  /** Called once a delivery method is chosen and the member checks out. */
  onCheckout: (delivery: DeliveryMethod) => void
}

/** Order summary card: totals, delivery choice and checkout. */
export function BagSummary({ subtotal, currency = 'USD', onCheckout }: BagSummaryProps) {
  const [delivery, setDelivery] = useState<DeliveryMethod>()
  const [showError, setShowError] = useState(false)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!delivery) {
      setShowError(true)
      return
    }
    onCheckout(delivery)
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Order summary"
      className="rounded-[3px] border border-line bg-white p-6"
    >
      <Eyebrow as="h2" tone="ink">
        Summary
      </Eyebrow>
      <dl className="mt-3 space-y-2 text-xs">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd>
            <Price amount={subtotal} currency={currency} showCurrency={false} variant="mono" />
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Sales tax</dt>
          <dd className="font-mono text-[11px]">Calculated at checkout</dd>
        </div>
      </dl>

      <div className="mt-6">
        <RadioGroup
          legend="Delivery"
          options={deliveryOptions}
          value={delivery}
          onChange={(value) => {
            setDelivery(value)
            setShowError(false)
          }}
          error={showError ? 'Choose how you’d like to receive your pieces.' : undefined}
        />
      </div>

      <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-xs text-ink">Due now</span>
        <Price
          amount={subtotal}
          currency={currency}
          showCurrency={false}
          variant="mono"
          className="text-2xl text-ink"
        />
      </div>

      <button type="submit" className={buttonStyles({ className: 'mt-4 h-11 w-full text-sm' })}>
        Checkout
      </button>
      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Paid in full at checkout. If authentication fails, you get a full refund.
      </p>
    </form>
  )
}
