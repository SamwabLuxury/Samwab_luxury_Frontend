import type { Product } from '@/features/catalog'
import { Eyebrow, Media, Price, TextButton } from '@/shared/ui'

interface SavedForLaterProps {
  products: readonly Product[]
  onMoveToBag: (id: string) => void
}

/** Compact list of pieces set aside, each with "Move to bag". Renders nothing when empty. */
export function SavedForLater({ products, onMoveToBag }: SavedForLaterProps) {
  if (products.length === 0) return null

  return (
    <section aria-labelledby="saved-heading" className="mt-10">
      <Eyebrow as="h2" id="saved-heading" tone="ink">
        Saved for later · {products.length}
      </Eyebrow>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {products.map((product) => (
          <li key={product.id} className="flex items-center gap-4 py-3">
            <Media asset={product.image} className="aspect-[4/5] w-10 shrink-0" />
            <span className="flex-1 font-serif text-base">{product.name}</span>
            <Price
              amount={product.price}
              currency={product.currency}
              showCurrency={false}
              variant="mono"
              className="text-xs"
            />
            <TextButton onClick={() => onMoveToBag(product.id)}>Move to bag</TextButton>
          </li>
        ))}
      </ul>
    </section>
  )
}
