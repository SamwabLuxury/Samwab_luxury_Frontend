import type { ReactNode } from 'react'
import type { Product } from '@/features/catalog'
import { formatPrice } from '@/shared/lib/formatPrice'
import { pluralize } from '@/shared/lib/text'
import { DescriptionList, Eyebrow } from '@/shared/ui'
import type { OrderTotals } from '../types'
import { OrderLine } from './OrderLine'

interface OrderSummaryPanelProps {
  items: readonly Product[]
  totals: OrderTotals
  /** The pay button, or other actions. */
  action: ReactNode
}

/** "Your order": pieces, totals and the payment action, shown beside checkout. */
export function OrderSummaryPanel({ items, totals, action }: OrderSummaryPanelProps) {
  return (
    <div>
      <Eyebrow tone="ink">Your order · {pluralize(items.length, 'piece')}</Eyebrow>
      <ul className="mt-4 space-y-4 border-b border-line pb-5">
        {items.map((item) => (
          <OrderLine key={item.id} product={item} />
        ))}
      </ul>

      <DescriptionList
        monoValues
        dividers={false}
        className="py-3"
        items={[
          { label: 'Pieces', value: formatPrice(totals.pieces) },
          { label: totals.taxLabel, value: formatPrice(totals.tax) },
        ]}
      />

      <div className="flex items-baseline justify-between border-t-2 border-ink/20 pt-4">
        <span className="font-serif text-lg">Due now</span>
        <span className="font-mono text-2xl text-ink">
          {formatPrice(totals.dueNow)}
          <span className="ml-1 text-sm">USD</span>
        </span>
      </div>

      <div className="mt-4">{action}</div>
      <p className="mt-3 text-[10px] text-ink">Full refund if it’s ever found not genuine.</p>
      <p className="mt-1 text-[10px] text-muted">
        Tell us within 24 hours of delivery if you change your mind or it isn’t as described.
      </p>
    </div>
  )
}
