import { describeCondition, describeCustody, type Product } from '@/features/catalog'
import { formatCompactPrice, formatPrice } from '@/shared/lib/formatPrice'
import { Media, Monogram, Price, TextButton } from '@/shared/ui'

interface BagLineItemProps {
  /** F35: the listed price, when an accepted offer changed it (product.price is the agreed one). */
  listedAt?: number | undefined
  product: Product
  onSaveForLater: () => void
  onRemove: () => void
}

/** One piece in the bag: passport details, price against its fair range, and actions. */
export function BagLineItem({ product, listedAt, onSaveForLater, onRemove }: BagLineItemProps) {
  return (
    <article className="flex gap-6 border-b border-line py-8">
      <Media asset={product.image} className="aspect-[4/5] w-24 shrink-0 md:w-[124px]" />

      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-mono text-[11px] text-muted">
            <Monogram size="xs" />
            Passport Nº {product.passportNumber}
          </p>
          <h2 className="mt-1 font-serif text-2xl leading-tight font-normal">{product.name}</h2>
          <p className="mt-2 text-xs text-ink/80">{describeCondition(product)}</p>
          <p className="mt-1.5 text-[11px] text-muted">{describeCustody(product)}</p>
          <div className="mt-4 flex gap-6">
            <TextButton onClick={onSaveForLater}>Save for later</TextButton>
            <TextButton onClick={onRemove}>Remove</TextButton>
          </div>
        </div>

        <div className="shrink-0 sm:text-right">
          <Price
            amount={product.price}
            currency={product.currency}
            showCurrency={false}
            variant="mono"
            className="block text-lg text-ink"
          />
          {listedAt !== undefined ? (
            <p className="mt-1 text-[11px] text-ink">
              Your accepted offer.{' '}
              <span className="text-muted">Listed at {formatPrice(listedAt)}.</span>
            </p>
          ) : (
            <p className="mt-1 font-mono text-[10px] text-muted">
              Fair price {formatCompactPrice(product.fairPrice.low)} –{' '}
              {formatCompactPrice(product.fairPrice.high)}
            </p>
          )}
        </div>
      </div>
    </article>
  )
}
