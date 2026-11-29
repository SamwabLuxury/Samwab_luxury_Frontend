import type { Product } from '@/features/catalog'
import { Media } from '@/shared/ui'

/** Thumbnail, name and a mono detail line, used at the top of drawers and flows. */
export function HoldingHeader({ product, detail }: { product: Product; detail: string }) {
  return (
    <div className="flex items-center gap-3">
      <Media asset={product.image} className="aspect-square w-12 shrink-0" />
      <div className="min-w-0">
        <p className="font-serif text-lg leading-tight text-ink">{product.name}</p>
        <p className="font-mono text-[9px] text-muted uppercase">{detail}</p>
      </div>
    </div>
  )
}
