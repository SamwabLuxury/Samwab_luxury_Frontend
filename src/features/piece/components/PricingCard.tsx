import { formatPrice } from '@/shared/lib/formatPrice'
import { Eyebrow, Price, TextLink } from '@/shared/ui'
import type { PricingBreakdown } from '../types'

interface PricingCardProps {
  price: number
  currency: string
  pricing: PricingBreakdown
}

const signed = (amount: number) => `${amount < 0 ? '−' : '+'}${formatPrice(Math.abs(amount))}`

/** Shows the arithmetic: three comparable sales, line-item adjustments, the asking price. */
export function PricingCard({ price, currency, pricing }: PricingCardProps) {
  const sales = pricing.comparables
  const average = Math.round(sales.reduce((sum, sale) => sum + sale.price, 0) / sales.length)

  return (
    <div className="mx-auto max-w-md rounded-[3px] border border-line bg-white p-6">
      <Eyebrow>How the price is set</Eyebrow>
      <p className="mt-2 font-serif text-xl leading-snug">{pricing.headline}</p>

      {sales.length > 0 && (
        <>
          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-3 text-[11px]">
            <span className="text-ink">
              {sales.length === 3 ? 'Closest three recent sales' : 'Closest recent sales'}
            </span>
            <span className="font-mono">{formatPrice(average)} avg</span>
          </div>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {sales.map((sale) => (
              <li key={sale.id} className="rounded-[2px] bg-sand/60 p-2.5">
                <p className="font-mono text-xs text-ink">{formatPrice(sale.price)}</p>
                <p className="mt-0.5 text-[9px] text-muted">{sale.date}</p>
                <p className="text-[9px] text-muted">{sale.note}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      <ul className="mt-4 divide-y divide-line border-y border-line">
        {pricing.adjustments.map((adjustment) => (
          <li
            key={adjustment.id}
            className="flex items-baseline justify-between gap-4 py-2.5 text-[11px]"
          >
            <span>
              <span className="block text-ink">{adjustment.label}</span>
              <span className="block text-[10px] text-muted">{adjustment.note}</span>
            </span>
            <span className="font-mono">{signed(adjustment.amount)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-xs text-ink">Our price</span>
        <Price
          amount={price}
          currency={currency}
          showCurrency={false}
          variant="mono"
          className="text-2xl"
        />
      </div>

      <p className="mt-4 flex gap-2 rounded-[2px] bg-sand/60 px-3 py-2.5 text-[10px] text-ink/80">
        <span aria-hidden className="text-gold">
          ◆
        </span>
        {pricing.note}
      </p>
      <TextLink href="#sales" className="mt-4">
        See every sale behind this estimate
      </TextLink>
    </div>
  )
}
