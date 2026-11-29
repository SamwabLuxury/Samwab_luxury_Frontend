import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'

interface PriceChartProps {
  sales: readonly number[]
  asking: number
  minimum: number
  middle: number
}

/** Recent sales along a price axis, with the seller's accept band and both prices marked. */
export function PriceChart({ sales, asking, minimum, middle }: PriceChartProps) {
  const low = Math.min(...sales, minimum) - 200
  const high = Math.max(...sales, asking) + 200
  const at = (price: number) => `${((price - low) / (high - low)) * 100}%`

  return (
    <figure
      aria-label={`Your asking price ${formatPrice(asking)} and minimum ${formatPrice(minimum)} against ${sales.length} recent sales`}
    >
      <div className="relative h-36">
        <div
          aria-hidden
          className="absolute top-6 bottom-6 bg-gold/80"
          style={{ left: at(minimum), width: `calc(${at(asking)} - ${at(minimum)})` }}
        >
          <span className="block p-1.5 text-[8px] text-white/90">Offers you’d accept</span>
        </div>
        {[
          { price: minimum, label: `Minimum ${formatPrice(minimum)}`, solid: false },
          { price: asking, label: `Asking ${formatPrice(asking)}`, solid: true },
        ].map((marker) => (
          <span
            key={marker.label}
            className={cn(
              'absolute top-0 -translate-x-1/2 rounded-full border px-2 py-0.5 text-[9px] whitespace-nowrap',
              marker.solid ? 'border-gold bg-gold text-white' : 'border-ink/40 bg-white text-ink',
            )}
            style={{ left: at(marker.price) }}
          >
            {marker.label}
          </span>
        ))}
        {sales.map((sale) => (
          <span
            key={sale}
            aria-hidden
            className="absolute bottom-6 size-4 -translate-x-1/2 rounded-t-full border border-ink/40 bg-paper"
            style={{ left: at(sale) }}
          />
        ))}
        <div aria-hidden className="absolute inset-x-0 bottom-6 h-px bg-ink/40" />
        {sales.map((sale) => (
          <span
            key={`label-${sale}`}
            className="absolute bottom-0 -translate-x-1/2 font-mono text-[8px] text-muted"
            style={{ left: at(sale) }}
          >
            {formatPrice(sale)}
          </span>
        ))}
      </div>
      <figcaption className="mt-1 text-center font-mono text-[8px] text-muted">
        Middle {formatPrice(middle)}
      </figcaption>
    </figure>
  )
}
