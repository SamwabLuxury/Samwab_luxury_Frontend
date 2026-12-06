import { formatPriceExact } from '@/shared/lib/formatPrice'
import { Eyebrow } from '@/shared/ui'
import { refundStateLabel } from '../lib/orderLabels'
import type { Order } from '../types'

/** "Refunded $12,500.00 · Not as described · Sent", one line per refund (build E33). */
export function RefundsBlock({ order }: { order: Order }) {
  const refunds = order.refunds ?? []
  if (refunds.length === 0) return null
  return (
    <section className="mt-8">
      <Eyebrow tone="ink">Refunds</Eyebrow>
      <ul className="mt-3 space-y-2 text-[11px] text-ink">
        {refunds.map((refund) => (
          <li key={refund.id} className="flex flex-wrap justify-between gap-x-3">
            <span>
              Refunded <span className="font-mono">{formatPriceExact(refund.amount)}</span> ·{' '}
              {refund.reasonLabel}
            </span>
            <span className={refund.status === 'failed' ? 'text-danger' : 'text-muted'}>
              {refundStateLabel(refund.status)}
            </span>
          </li>
        ))}
      </ul>
      {(order.refunded ?? 0) > 0 && (
        <p className="mt-3 flex items-baseline justify-between border-t border-line pt-2 text-xs text-ink">
          <span>Back on your card so far</span>
          <span className="font-mono">{formatPriceExact(order.refunded ?? 0)}</span>
        </p>
      )}
    </section>
  )
}
