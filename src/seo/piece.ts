/** A piece's search listing, link preview and product data (schema.org), built on the server. */
import type { Metadata } from 'next'
import {
  findProduct,
  listingPhotos,
  toProduct,
  type ListingDetailDto,
  type Product,
} from '@/features/catalog'
import { paths } from '@/shared/config'
import { readApi, usesApi } from './api'
import { absoluteUrl, pageMetadata, SITE_NAME } from './site'

export type PieceSeo =
  | {
      status: 'ok'
      product: Product
      photo: { url: string; alt: string } | null
      /** The API's answer itself, so the page can render with it (F4); absent on placeholder data. */
      listing?: ListingDetailDto
    }
  | { status: 'missing' }
  | { status: 'unavailable' }

export async function loadPieceSeo(id: string): Promise<PieceSeo> {
  if (!usesApi()) {
    const product = findProduct(id)
    if (!product) return { status: 'missing' }
    return { status: 'ok', product, photo: { url: product.image.src, alt: product.image.alt } }
  }
  const answer = await readApi<ListingDetailDto>(`/api/v1/listings/${encodeURIComponent(id)}/`)
  if (answer.status !== 'ok') return answer
  const [cover] = listingPhotos(answer.data)
  return {
    status: 'ok',
    product: toProduct(answer.data),
    listing: answer.data,
    photo: cover
      ? { url: cover.sizes.medium, alt: cover.alt || toProduct(answer.data).name }
      : null,
  }
}

const usd = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)

function describe(product: Product): string {
  const parts = [
    pieceTitle(product),
    product.grade ? `Grade: ${product.grade}` : null,
    product.year ? `Made ${product.year}` : null,
    product.status === 'sold' ? 'Sold' : usd(product.price),
  ].filter(Boolean)
  return `${parts.join(' · ')}. Authenticated by LegitApp, with its passport and condition report.`
}

/**
 * "Hermès Kelly 28". The API's titles usually start with the house already
 * ("Christian Dior Lady Dior Cannage"), so the house is added only when missing.
 */
export function pieceTitle(product: { designer: string; name: string }): string {
  const { designer, name } = product
  if (!designer || name.toLowerCase().startsWith(designer.toLowerCase())) return name
  return `${designer} ${name}`
}

export function pieceMetadata(id: string, seo: PieceSeo): Metadata {
  const path = paths.piece(id)
  if (seo.status !== 'ok') return pageMetadata({ title: 'A piece in the vault', path })
  const { product, photo } = seo
  return {
    ...pageMetadata({
      title: pieceTitle(product),
      description: describe(product),
      path,
      image: photo,
    }),
    other: {
      'product:price:amount': String(product.price),
      'product:price:currency': product.currency,
      'product:availability': product.status === 'sold' ? 'out of stock' : 'in stock',
    },
  }
}

/** schema.org Product with its Offer, so search results can show the price and availability. */
export function pieceStructuredData(id: string, seo: PieceSeo): Record<string, unknown> | null {
  if (seo.status !== 'ok') return null
  const { product, photo } = seo
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: pieceTitle(product),
    brand: { '@type': 'Brand', name: product.designer },
    ...(photo
      ? { image: [photo.url.startsWith('http') ? photo.url : absoluteUrl(photo.url)] }
      : {}),
    ...(product.passportNumber ? { sku: product.passportNumber } : {}),
    itemCondition:
      product.grade === 'New'
        ? 'https://schema.org/NewCondition'
        : 'https://schema.org/UsedCondition',
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(paths.piece(id)),
      price: product.price,
      priceCurrency: product.currency,
      availability:
        product.status === 'sold' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: SITE_NAME },
    },
  }
}
