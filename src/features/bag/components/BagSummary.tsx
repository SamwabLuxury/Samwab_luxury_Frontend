import type { FormEvent } from 'react'
import { buttonStyles, Eyebrow, Price } from '@/shared/ui'

interface BagSummaryProps {
  subtotal: number
  currency?: string
  onCheckout: () => void
}

/** Order summary card: totals, delivery and checkout. */
export function BagSummary({ subtotal, currency = 'USD', onCheckout }: BagSummaryProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onCheckout()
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
        <p className="text-xs text-ink">Delivery</p>
        <p className="mt-1 text-[11px] text-muted">Send your own courier</p>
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
        Paid in full at checkout. Full refund if it’s ever found not genuine.
      </p>
    </form>
  )
}
