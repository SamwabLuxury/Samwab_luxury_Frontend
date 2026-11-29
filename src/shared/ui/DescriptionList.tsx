import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export interface DescriptionItem {
  label: ReactNode
  value: ReactNode
}

interface DescriptionListProps {
  items: readonly DescriptionItem[]
  /** `rows`: label left, value right. `stacked`: small caps label above the value. */
  layout?: 'rows' | 'stacked'
  /** Render values in the monospace ledger face. */
  monoValues?: boolean
  dividers?: boolean
  className?: string
}

/** Label/value pairs: spec tables, summaries, storage terms. */
export function DescriptionList({
  items,
  layout = 'rows',
  monoValues = false,
  dividers = true,
  className,
}: DescriptionListProps) {
  return (
    <dl className={cn(dividers && 'divide-y divide-line', 'text-[11px]', className)}>
      {items.map((item, index) => (
        <div
          key={index}
          className={cn(
            layout === 'rows'
              ? 'flex items-baseline justify-between gap-6 py-2'
              : 'grid grid-cols-[minmax(120px,0.4fr)_1fr] gap-4 py-2.5',
          )}
        >
          <dt
            className={cn(
              'text-muted',
              layout === 'stacked' && 'text-[10px] font-medium tracking-[0.14em] uppercase',
            )}
          >
            {item.label}
          </dt>
          <dd
            className={cn('text-ink', layout === 'rows' && 'text-right', monoValues && 'font-mono')}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
