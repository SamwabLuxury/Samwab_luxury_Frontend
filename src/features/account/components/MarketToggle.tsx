import { cn } from '@/shared/lib/cn'
import type { ShoppingFrom } from '../model/authService'

const markets: Record<ShoppingFrom, { label: string; note: string }> = {
  international: {
    label: 'International · USD',
    note: 'Prices in US dollars. Pay by card or Apple Pay. Collect at the vault or send your own courier.',
  },
  nigeria: {
    label: 'Nigeria · NGN',
    note: 'Prices in naira. Pay by card, transfer or Paystack link. Pieces held abroad are marked “Not available for delivery to Nigeria”.',
  },
}

interface MarketToggleProps {
  value: ShoppingFrom
  onChange: (market: ShoppingFrom) => void
  legend?: string
}

/** International or Nigeria, as a two-way pill switch; sets the currency she sees. */
export function MarketToggle({ value, onChange, legend = 'Market' }: MarketToggleProps) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-[10px] font-medium tracking-[0.14em] text-ink uppercase">
        {legend}
      </legend>
      <div className="grid grid-cols-2 rounded-full bg-sand p-0.5">
        {(Object.keys(markets) as ShoppingFrom[]).map((market) => (
          <label
            key={market}
            className={cn(
              'rounded-full border px-3 py-1.5 text-center text-[10px] whitespace-nowrap transition-colors',
              value === market
                ? 'border-ink bg-espresso text-cream'
                : 'border-transparent text-muted hover:text-ink',
            )}
          >
            <input
              type="radio"
              name="market"
              value={market}
              checked={value === market}
              onChange={() => onChange(market)}
              className="sr-only"
            />
            {markets[market].label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
