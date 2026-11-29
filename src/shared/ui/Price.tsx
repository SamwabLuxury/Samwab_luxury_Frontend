import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'

interface PriceProps {
  amount: number
  currency?: string
  /** Show the currency code after the amount, e.g. "$14,200 USD". */
  showCurrency?: boolean
  /** `mono` for ledger-style figures (bag, summary). */
  variant?: 'sans' | 'mono'
  className?: string
}

export function Price({
  amount,
  currency = 'USD',
  showCurrency = true,
  variant = 'sans',
  className,
}: PriceProps) {
  return (
    <span className={cn(variant === 'mono' ? 'font-mono' : 'font-medium', className)}>
      {formatPrice(amount, currency)}
      {showCurrency && <span className="ml-1 text-[0.7em] font-normal text-muted">{currency}</span>}
    </span>
  )
}
