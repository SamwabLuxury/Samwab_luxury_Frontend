import type { ReactNode } from 'react'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Badge, Media, Price, ZoomLens } from '@/shared/ui'
import type { Product } from '../types'
import { GradeSeal } from './GradeSeal'

interface ProductCardProps {
  product: Product
  /** Where the card leads. Defaults to the piece page. */
  href?: string
  /** Replaces the default "Sold" badge on the photo, e.g. a "Verification pending" pill. */
  badge?: ReactNode
  /** Shows a magnifier over the photo on mouse hover, e.g. in the shop. */
  zoomable?: boolean
  /** "feature": the photo grows to fill a taller grid cell, e.g. the lead piece of a drop. */
  size?: 'default' | 'feature'
}

/** The passport card: every piece is presented like the document it ships with. */
export function ProductCard({
  product,
  href = paths.piece(product.id),
  badge,
  zoomable = false,
  size = 'default',
}: ProductCardProps) {
  const isSold = product.status === 'sold'
  const isFeature = size === 'feature'
  const specs = [
    { label: 'Checked', value: product.checkedBy },
    // Left out when the place isn't known (pieces from the API, for now).
    ...(product.custody ? [{ label: 'Custody', value: product.custody }] : []),
    { label: 'Year', value: product.year ?? '—' },
  ]
  const photo = (
    <Media
      asset={product.image}
      className={isFeature ? 'h-full min-h-80' : 'aspect-square'}
      imageClassName={cn(isSold && 'opacity-60')}
    />
  )

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-[3px] border border-line-gold bg-paper">
      <div className={cn('relative', isFeature && 'flex-1')}>
        {zoomable ? (
          // Sits above the card's stretched title link so the lens receives the mouse; the photo
          // links to the piece itself. Hidden from assistive tech: the title link is the one to use.
          <a href={href} tabIndex={-1} aria-hidden className="relative z-[1] block">
            <ZoomLens size={130} zoom={2.2}>
              {photo}
            </ZoomLens>
          </a>
        ) : (
          photo
        )}
        {badge ? (
          <span className="absolute top-3 left-3">{badge}</span>
        ) : isSold ? (
          <Badge className="absolute top-3 left-3">Sold</Badge>
        ) : (
          product.featured && <Badge className="absolute top-3 left-3">Featured</Badge>
        )}
      </div>

      <Perforation />

      <div className={cn('flex flex-col px-4 pt-3', !isFeature && 'flex-1', isFeature && 'px-5')}>
        <div className="flex items-center justify-between text-[9px] tracking-[0.16em] text-muted uppercase">
          {/* The item code staff type ("SW-0003"), else the passport number. */}
          <span>{product.itemCode ? 'Item' : 'Passport'}</span>
          <span className="font-mono tracking-normal text-ink">
            Nº {product.itemCode ?? product.passportNumber}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <h3
            className={cn(
              'font-serif leading-tight font-medium',
              isFeature ? 'text-2xl' : 'text-lg',
              isSold ? 'text-muted' : 'text-ink',
            )}
          >
            <a href={href} className="after:absolute after:inset-0">
              {product.name}
            </a>
          </h3>
          <GradeSeal grade={product.grade} />
        </div>

        <dl className="mt-3 mb-3 grid grid-cols-[auto_auto_1fr] gap-x-5">
          {specs.map((spec) => (
            <div key={spec.label}>
              <dt className="text-[9px] font-medium tracking-[0.14em] text-gold uppercase">
                {spec.label}
              </dt>
              <dd className="mt-0.5 text-[11px] text-ink">{spec.value}</dd>
            </div>
          ))}
        </dl>

        <div className="-mx-4 mt-auto flex items-baseline justify-between border-t border-line-gold bg-guilloche px-4 pt-2.5 pb-4">
          {isSold ? (
            <span className="text-sm text-muted">Sold</span>
          ) : (
            <Price amount={product.price} currency={product.currency} className="text-sm" />
          )}
          <span className="text-[10px] text-muted">{product.provenance}</span>
        </div>
      </div>
    </article>
  )
}

/** Dotted tear line with half-circle notches, like a ticket stub. */
function Perforation() {
  return (
    <div aria-hidden className="relative h-0 border-t border-dashed border-gold-soft/70">
      <span className="absolute -top-1.5 -left-1.5 size-3 rounded-full border border-line-gold bg-cream" />
      <span className="absolute -top-1.5 -right-1.5 size-3 rounded-full border border-line-gold bg-cream" />
    </div>
  )
}
