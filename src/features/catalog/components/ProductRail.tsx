import { useId } from 'react'
import { cn } from '@/shared/lib/cn'
import { Eyebrow, TextLink } from '@/shared/ui'
import type { Product } from '../types'
import { ProductGrid } from './ProductGrid'

interface ProductRailProps {
  title: string
  products: readonly Product[]
  seeAll?: { label?: string; to: string }
  /** `eyebrow`: small caps with a rule (bag). `serif`: section heading (piece page). */
  titleStyle?: 'eyebrow' | 'serif'
  className?: string
}

/** Small-caps titled row of passport cards, e.g. "Recently viewed · Still in the vault". */
export function ProductRail({
  title,
  products,
  seeAll,
  titleStyle = 'eyebrow',
  className,
}: ProductRailProps) {
  const headingId = useId()
  if (products.length === 0) return null

  return (
    <section aria-labelledby={headingId} className={className}>
      <div
        className={cn(
          'flex items-end justify-between',
          titleStyle === 'eyebrow' && 'border-b border-line pb-3',
        )}
      >
        {titleStyle === 'serif' ? (
          <h2 id={headingId} className="font-serif text-3xl font-normal tracking-tight">
            {title}
          </h2>
        ) : (
          <Eyebrow as="h2" id={headingId} tone="ink">
            {title}
          </Eyebrow>
        )}
        {seeAll && <TextLink to={seeAll.to}>{seeAll.label ?? 'See all'}</TextLink>}
      </div>
      <div className="mt-6">
        <ProductGrid products={products} />
      </div>
    </section>
  )
}
