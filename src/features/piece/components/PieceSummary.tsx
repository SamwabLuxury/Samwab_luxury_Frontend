import { Link } from '@/shared/router'
import { GradeSeal, type Product } from '@/features/catalog'
import { formatDropLabel, type Drop } from '@/features/drops'
import { routes } from '@/shared/config'
import { formatCompactPrice } from '@/shared/lib/formatPrice'
import { padNumber } from '@/shared/lib/text'
import { Button, buttonStyles, DescriptionList, Eyebrow, Price } from '@/shared/ui'
import type { PieceDetails } from '../types'

interface PieceSummaryProps {
  product: Product
  details: PieceDetails
  drop: Drop | undefined
  inBag: boolean
  onAddToBag: () => void
}

/** Everything needed to decide: lot, name, grade, story, price against its fair range, details. */
export function PieceSummary({ product, details, drop, inBag, onAddToBag }: PieceSummaryProps) {
  const isSold = product.status === 'sold'
  const verifiedOnArrival = product.keeper === 'partner'

  return (
    <div>
      {details.lot && (
        <p className="flex items-baseline gap-1 font-serif text-ink">
          <span className="text-sm">Nº</span>
          <span className="text-5xl leading-none">{padNumber(details.lot.number)}</span>
        </p>
      )}
      <p className="mt-2 text-[10px] text-muted">
        {drop
          ? `${formatDropLabel(drop)} · ${drop.title}${details.lot ? ` · lot ${details.lot.number} of ${details.lot.of}` : ''}`
          : product.provenance}
      </p>

      <Eyebrow tone="ink" className="mt-4">
        {product.designer}
      </Eyebrow>
      <h1 className="mt-1 font-serif text-4xl leading-tight font-normal tracking-tight md:text-5xl">
        {product.name.split(',')[0]}
      </h1>
      <p className="mt-1 font-serif text-lg text-muted italic">{details.subtitle}</p>

      <div className="mt-4 flex items-center gap-3">
        <GradeSeal grade={product.grade} />
        <p className="text-[11px] leading-tight">
          <span className="block text-ink">{product.grade}</span>
          {details.marks.length > 0 && (
            <span className="block text-muted">{details.marks.length} marks, each on the map</span>
          )}
        </p>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink/80">{details.description}</p>

      <div className="mt-6 flex items-end justify-between gap-4 border-t border-line pt-4">
        <div>
          <p className="text-[10px] text-muted">Price</p>
          {isSold ? (
            <p className="font-serif text-2xl text-muted">Sold</p>
          ) : (
            <Price amount={product.price} currency={product.currency} className="text-2xl" />
          )}
        </div>
        {/* A range needs recent sales; without them low and high are just the price. */}
        {product.fairPrice.low !== product.fairPrice.high && (
          <p className="text-right text-[10px] text-muted">
            Fair price for this piece
            <span className="block font-mono text-ink">
              {formatCompactPrice(product.fairPrice.low)} –{' '}
              {formatCompactPrice(product.fairPrice.high)}
            </span>
          </p>
        )}
      </div>

      {!isSold &&
        (inBag ? (
          <Link
            to={routes.bag}
            className={buttonStyles({ variant: 'outline', className: 'mt-4 h-11 w-full' })}
          >
            In your bag · View bag
          </Link>
        ) : (
          <Button className="mt-4 h-11 w-full" onClick={onAddToBag}>
            Add to bag
          </Button>
        ))}
      <p className="mt-2 text-[10px] text-muted">
        Held for you for 15 minutes once it’s in your bag. Full refund if a check ever fails.
      </p>

      {verifiedOnArrival && (
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[2px] bg-line text-[10px]">
          <div className="bg-sand/70 p-3">
            <dt className="text-ink">Before it ships</dt>
            <dd className="mt-1 text-muted">Sent to Vault 1, checked by LegitApp and graded.</dd>
          </div>
          <div className="bg-sand/70 p-3">
            <dt className="text-ink">If a check fails</dt>
            <dd className="mt-1 text-muted">A full refund. Nothing to send back.</dd>
          </div>
        </dl>
      )}

      <Eyebrow tone="ink" className="mt-8">
        The details
      </Eyebrow>
      <DescriptionList
        className="mt-2"
        items={
          product.vaultLocation
            ? [...details.specs, { label: 'In the vault', value: product.vaultLocation }]
            : details.specs
        }
      />
    </div>
  )
}
