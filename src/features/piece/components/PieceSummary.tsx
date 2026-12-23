import type { ReactNode } from 'react'
import { Link } from '@/shared/router'
import { canBuyOnline, GradeSeal, type Product } from '@/features/catalog'
import { formatDropLabel, formatDropTime, type Drop } from '@/features/drops'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { padNumber } from '@/shared/lib/text'
import { Button, buttonStyles, ChevronRightIcon, DescriptionList, Eyebrow } from '@/shared/ui'
import type { PieceDetails } from '../types'
import { HeldNotice } from './HeldNotice'

interface PieceSummaryProps {
  product: Product
  details: PieceDetails
  /** Its drop; `opensAt` only when known (the sample drops have it, the API doesn't say). */
  drop: (Pick<Drop, 'number'> & { opensAt?: string | undefined }) | undefined
  inBag: boolean
  onAddToBag: () => void
  /** F34: opens the offer panel; absent when the piece takes no offers. */
  onOffer?: (() => void) | undefined
  /** F34 (E68): another buyer's checkout holds it until then. */
  heldUntil?: string | null
  /** F34: her own offer on it, under the buttons (Figma 03 · offer pending). */
  offerBox?: ReactNode
  onDescription: () => void
  /** Absent when nothing about its size is known. */
  onSizeGuide?: (() => void) | undefined
}

/**
 * Everything needed to decide: lot, name, grade, story, price against recent sales, the lot
 * record (Figma 03). On phones "Buy now" sits in a bar at the foot of the screen (BuyBar).
 */
export function PieceSummary({
  product,
  details,
  drop,
  inBag,
  onAddToBag,
  onDescription,
  onSizeGuide,
  onOffer,
  heldUntil,
  offerBox,
}: PieceSummaryProps) {
  const isSold = product.status === 'sold'
  const verifiedOnArrival = product.keeper === 'partner'
  const buyable = canBuyOnline(product)
  const markCount = details.marks.length

  return (
    <div>
      {details.lot && (
        <p className="flex items-baseline gap-2 font-serif text-ink">
          <span className="font-sans text-[13px] tracking-[0.14em] text-muted uppercase md:text-[10px]">
            Lot
          </span>
          <span className="text-[64px] leading-none md:text-5xl">
            {padNumber(details.lot.number)}
          </span>
        </p>
      )}
      <p className="mt-3 text-[13px] tracking-[0.12em] text-muted uppercase md:mt-2 md:text-[10px]">
        {drop
          ? drop.opensAt
            ? `From ${formatDropLabel(drop)} · presented live ${formatDropTime(new Date(drop.opensAt), 'short')}`
            : `From ${formatDropLabel(drop)}`
          : product.provenance}
      </p>

      <Eyebrow
        tone="ink"
        className="mt-4 max-md:text-[22px] max-md:font-normal max-md:tracking-normal max-md:normal-case"
      >
        {product.designer}
      </Eyebrow>
      <h1 className="mt-1 font-serif text-[44px] leading-[1.05] font-normal tracking-tight md:text-5xl md:leading-tight">
        {product.name.split(',')[0]}
      </h1>
      <p className="mt-1 font-serif text-[24px] text-muted md:text-lg md:italic">
        {details.subtitle}
      </p>

      <div className="mt-4 flex items-center gap-3">
        <GradeSeal grade={product.grade} />
        <p className="text-[15px] leading-tight md:text-[11px]">
          <span className="block text-ink">{product.grade}</span>
          {markCount > 0 && (
            <span className="block text-muted">{markCount} marks, all photographed</span>
          )}
        </p>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-ink/80 md:text-xs">
        {details.description}
      </p>

      <div className="mt-6 flex items-end justify-between gap-4 border-t border-line pt-4">
        <div>
          <p className="text-[13px] tracking-[0.12em] text-muted uppercase md:text-[10px] md:tracking-normal md:normal-case">
            Price
          </p>
          {isSold ? (
            <p className="font-serif text-2xl text-muted">Sold</p>
          ) : (
            <p className="font-mono text-[26px] leading-tight whitespace-nowrap text-ink md:font-sans md:text-2xl md:font-medium">
              {formatPrice(product.price, product.currency)}{' '}
              <span className="md:text-[0.7em] md:font-normal md:text-muted">
                {product.currency}
              </span>
            </p>
          )}
        </div>
        {/* A range needs recent sales; without them low and high are just the price. */}
        {product.fairPrice.low !== product.fairPrice.high && (
          <p className="text-right text-[13px] tracking-[0.12em] text-muted uppercase md:text-[10px] md:tracking-normal md:normal-case">
            Recent sales{product.grade ? `, ${product.grade}` : ''}
            <span className="block font-mono text-[15px] tracking-normal text-ink normal-case md:text-[11px]">
              {formatPrice(product.fairPrice.low)} – {formatPrice(product.fairPrice.high)}
            </span>
          </p>
        )}
      </div>

      <div
        className={cn(
          'mt-4 grid border-y border-line',
          onSizeGuide ? 'grid-cols-2 divide-x divide-line' : 'grid-cols-1',
        )}
      >
        <SheetButton onClick={onDescription}>Description</SheetButton>
        {onSizeGuide && <SheetButton onClick={onSizeGuide}>Size guide</SheetButton>}
      </div>

      {!isSold && !buyable && <NotYetForSale />}
      {!isSold && buyable && heldUntil && <HeldNotice until={heldUntil} />}
      {!isSold && buyable && !heldUntil && (
        <div className={cn('hidden md:grid md:gap-3', onOffer && 'md:grid-cols-2')}>
          {inBag ? (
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
          )}
          {onOffer && (
            <Button variant="outline" className="mt-4 h-11 w-full" onClick={onOffer}>
              Make an offer
            </Button>
          )}
        </div>
      )}
      {!isSold && offerBox}
      <p
        className={cn('mt-3 text-[15px] text-muted md:mt-2 md:text-[10px]', !buyable && 'sr-only')}
      >
        Paid in full at checkout. Held for you for 10 minutes once you start paying; a full refund
        if a check ever fails.
      </p>

      {verifiedOnArrival && (
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[2px] bg-line text-[13px] md:text-[10px]">
          <div className="bg-sand/70 p-3">
            <dt className="text-ink">Before it ships</dt>
            <dd className="mt-1 text-muted">Sent to our vault, checked by LegitApp and graded.</dd>
          </div>
          <div className="bg-sand/70 p-3">
            <dt className="text-ink">If a check fails</dt>
            <dd className="mt-1 text-muted">A full refund. Nothing to send back.</dd>
          </div>
        </dl>
      )}

      <Eyebrow tone="muted" className="mt-8">
        Lot record
      </Eyebrow>
      <DescriptionList
        className="mt-2 max-md:[&_dd]:text-[15px] max-md:[&_dt]:text-[13px] max-md:[&_dt]:tracking-[0.12em] max-md:[&_dt]:uppercase"
        items={
          product.vaultLocation
            ? [...details.specs, { label: 'In the vault', value: product.vaultLocation }]
            : details.specs
        }
      />
    </div>
  )
}

/** A seller's bag before seller shipping exists: no "Buy", and why (phones and computers). */
function NotYetForSale() {
  return (
    <div role="note" className="mt-4 border border-line bg-sand/60 px-4 py-3.5">
      <p className="text-[15px] text-ink md:text-xs">Not on sale online yet.</p>
      <p className="mt-1 text-[14px] leading-relaxed text-muted md:text-[11px]">
        This bag is still with its seller. We checked it from the seller’s photos; it can be bought
        here once we start collecting sellers’ bags. Save it to find it again.
      </p>
    </div>
  )
}

function SheetButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className="flex min-h-14 items-center justify-between gap-2 px-1 text-[15px] text-ink not-first:pl-4 first:pl-0 md:min-h-11 md:text-xs"
    >
      {children}
      <ChevronRightIcon aria-hidden className="size-4 text-muted" />
    </button>
  )
}

interface BuyBarProps {
  price: number
  currency: string
  inBag: boolean
  onBuy: () => void
  /** F34: "Offer" beside "Buy now"; absent when the piece takes no offers. */
  onOffer?: (() => void) | undefined
  /** F34 (E68): another buyer is paying; the bar says until when instead. */
  heldUntil?: string | null
}

/**
 * Phones: "Buy now · $14,200" stays at the foot of the screen, above the tab bar (Figma 03 ·
 * mobile). "Make an offer" waits for offers (build E36, owners' question 1).
 */
export function BuyBar({ price, currency, inBag, onBuy, onOffer, heldUntil }: BuyBarProps) {
  if (heldUntil) {
    return (
      <div className="fixed inset-x-0 bottom-tab-bar z-20 border-t border-line bg-cream/95 px-4 py-2 backdrop-blur md:hidden">
        <p role="status" className="text-center text-[14px] text-ink">
          Someone is paying for this now. Back on sale at{' '}
          {new Date(heldUntil).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}{' '}
          if they don’t finish.
        </p>
      </div>
    )
  }
  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-tab-bar z-20 border-t border-line bg-cream/95 px-4 py-3 backdrop-blur md:hidden',
        onOffer && !inBag && 'grid grid-cols-[1fr_auto] gap-3',
      )}
    >
      {onOffer && !inBag && (
        <Button size="lg" variant="outline" className="order-2 px-5" onClick={onOffer}>
          Offer
        </Button>
      )}
      {inBag ? (
        <Link
          to={routes.bag}
          className={buttonStyles({ variant: 'outline', size: 'lg', className: 'w-full' })}
        >
          In your bag · View bag
        </Link>
      ) : (
        <Button size="lg" className="w-full" onClick={onBuy}>
          Buy now · {formatPrice(price, currency)}
        </Button>
      )}
    </div>
  )
}
