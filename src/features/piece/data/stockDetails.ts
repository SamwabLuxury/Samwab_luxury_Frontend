import { gradeLabel, type Product, type StockItem } from '@/features/catalog'
import type { PieceDetails } from '../types'

/** Piece page content for real stock: the sheet's details, with nothing invented for blanks. */
export function stockDetails(item: StockItem, product: Product): PieceDetails {
  const specs: [string, string | undefined][] = [
    ['Designer', item.designer],
    ['Model', item.name],
    ['Category', item.category],
    ['Colour', item.colour],
    ['Material', item.material],
    ['Hardware', item.hardware],
    ['Size', item.size],
    ['Usual size of this model', item.size ? undefined : item.typicalSize],
    ['Era', item.era],
    ['Condition', gradeLabel(item.grade)],
    ['Authenticated by', product.checkedBy],
    ['Comes with', item.comesWith],
    ['Held in', product.custody],
    ['Delivery', product.worldwide ? 'Available worldwide' : undefined],
    ['Item', item.code],
  ]
  return {
    subtitle: [item.material, `${item.hardware.toLowerCase()}-tone hardware`]
      .filter(Boolean)
      .join(' · '),
    description: item.description,
    gallery: [{ id: `${item.id}-front`, caption: 'Front', asset: product.image }],
    marksPhoto: product.image,
    marks: [],
    pricing: { headline: '', comparables: [], adjustments: [], note: '' },
    specs: specs.flatMap(([label, value]) => (value ? [{ label, value }] : [])),
    ...(item.notice ? { notice: item.notice } : {}),
  }
}
