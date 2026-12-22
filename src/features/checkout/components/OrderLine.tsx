import { GradeSeal, type Product } from '@/features/catalog'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Media, Price } from '@/shared/ui'

/** One piece in an order summary: designer, name, passport and price. */
export function OrderLine({
  product,
  listedAt,
}: {
  product: Product
  listedAt?: number | undefined
}) {
  const checkedOnArrival = product.keeper === 'partner'
  return (
    <li className="flex gap-3">
      <Media asset={product.image} className="aspect-[4/5] w-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[9px] tracking-[0.14em] text-muted uppercase">{product.designer}</p>
        <p className="text-xs text-ink">{product.name}</p>
        <p className="mt-1 flex items-center gap-1.5 font-mono text-[9px] text-muted">
          Nº {product.passportNumber}
          <GradeSeal grade={product.grade} size="xs" />
        </p>
        {listedAt !== undefined && (
          <p className="text-[10px] text-ink">
            Your accepted offer.{' '}
            <span className="text-muted">Listed at {formatPrice(listedAt)}.</span>
          </p>
        )}
        {checkedOnArrival && (
          <p className="text-[10px] text-muted">
            Checked when it reaches the vault. Full refund if it fails.
          </p>
        )}
      </div>
      <Price
        amount={product.price}
        currency={product.currency}
        showCurrency={false}
        variant="mono"
        className="text-xs"
      />
    </li>
  )
}
