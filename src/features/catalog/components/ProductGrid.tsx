import type { Product } from '../types'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  products: readonly Product[]
  /** Magnifier over each photo on hover. */
  zoomable?: boolean
}

export function ProductGrid({ products, zoomable = false }: ProductGridProps) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:gap-x-6 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} zoomable={zoomable} />
        </li>
      ))}
    </ul>
  )
}
