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
  deliveryLabel: string
  /** F35: listed prices of pieces bought at an accepted offer, by id. */
  listedAt?: ReadonlyMap<string, number> | undefined
  /** The pay button, or other actions. */
  action: ReactNode
}

/** "Your order": pieces, totals and the payment action, shown beside checkout. */
export function OrderSummaryPanel({
  items,
  totals,
  deliveryLabel,
  listedAt,
  action,
}: OrderSummaryPanelProps) {
  const openTax = totals.tax === null

  return (
    <div>
      <Eyebrow tone="ink">Your order · {pluralize(items.length, 'piece')}</Eyebrow>
      <ul className="mt-4 space-y-4 border-b border-line pb-5">
        {items.map((item) => (
          <OrderLine key={item.id} product={item} listedAt={listedAt?.get(item.id)} />
        ))}
      </ul>

      <DescriptionList
        monoValues
        dividers={false}
        className="py-3"
        items={[
          { label: 'Pieces', value: formatPrice(totals.pieces) },
          ...(openTax ? [{ label: deliveryLabel, value: 'Free' }] : []),
          { label: totals.taxLabel, value: openTax ? 'TBD' : formatPrice(totals.tax ?? 0) },
        ]}
      />

      <div className="flex items-baseline justify-between border-t-2 border-ink/20 pt-4">
        <span className="font-serif text-lg">Due now</span>
        <span className="font-mono text-2xl text-ink">
          {formatPrice(totals.dueNow)}
          <span className="ml-1 text-sm">{openTax ? '+ tax' : 'USD'}</span>
        </span>
      </div>

      <div className="mt-4">{action}</div>
      <p className="mt-3 text-[10px] text-ink">Full refund if a check fails.</p>
      <p className="mt-1 text-[10px] text-muted">Ask for a return within 12 hours of delivery.</p>
    </div>
  )
}
