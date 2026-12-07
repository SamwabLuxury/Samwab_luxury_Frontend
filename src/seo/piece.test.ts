// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { kellyListing } from '@/test/fixtures/listings'
import { loadPieceSeo, pieceMetadata, pieceStructuredData } from './piece'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

function useApiWith(answer: () => Promise<Response>) {
  vi.stubEnv('NEXT_PUBLIC_DATA_SOURCE', 'api')
  vi.stubGlobal('fetch', vi.fn(answer))
}

describe('a piece’s search listing and link preview', () => {
  it('names the piece, its grade, year and price, with its photo', async () => {
    useApiWith(async () => Response.json(kellyListing))
    const seo = await loadPieceSeo(kellyListing.id)
    const metadata = pieceMetadata(kellyListing.id, seo)

    expect(metadata.title).toBe('Hermès Kelly 28, Gold Togo')
    expect(metadata.description).toMatch(
      /^Hermès Kelly 28, Gold Togo · Grade: Excellent · Made 2019 · \$14,200\./,
    )
    expect(metadata.alternates).toEqual({ canonical: `/piece/${kellyListing.id}` })
    expect(metadata.openGraph?.images).toEqual([
      {
        url: 'https://res.cloudinary.com/samwab/medium/photo-1.jpg',
        alt: 'Kelly 28, Gold Togo, listing photo 1',
      },
    ])
  })

  it('gives search engines the product, its price and whether it can be bought', async () => {
    useApiWith(async () => Response.json(kellyListing))
    const data = pieceStructuredData(kellyListing.id, await loadPieceSeo(kellyListing.id))
    expect(data).toMatchObject({
      '@type': 'Product',
      brand: { name: 'Hermès' },
      offers: { price: 14_200, priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    })
  })

  it('says “missing” when the API has no such piece, so the page answers 404', async () => {
    useApiWith(async () => new Response('{}', { status: 404 }))
    expect(await loadPieceSeo('nope')).toEqual({ status: 'missing' })
  })

  it('falls back to the site’s defaults, never a 404, when the API is slow or asleep', async () => {
    useApiWith(async () => {
      throw new DOMException('The operation timed out.', 'TimeoutError')
    })
    const seo = await loadPieceSeo(kellyListing.id)
    expect(seo).toEqual({ status: 'unavailable' })
    expect(pieceMetadata(kellyListing.id, seo).title).toBe('A piece in the vault')
    expect(pieceStructuredData(kellyListing.id, seo)).toBeNull()
  })

  it('leaves out the grade of a piece not graded yet', async () => {
    useApiWith(async () =>
      Response.json({ ...kellyListing, piece: { ...kellyListing.piece, condition_grade: '' } }),
    )
    const metadata = pieceMetadata(kellyListing.id, await loadPieceSeo(kellyListing.id))
    expect(metadata.description).not.toMatch(/Grade/)
  })
})

describe('pieceTitle', () => {
  it('adds the house only when the title does not start with it', async () => {
    const { pieceTitle } = await import('./piece')
    expect(pieceTitle({ designer: 'Hermès', name: 'Kelly 28, Gold Togo' })).toBe(
      'Hermès Kelly 28, Gold Togo',
    )
    expect(
      pieceTitle({ designer: 'Christian Dior', name: 'Christian Dior Lady Dior Cannage, White' }),
    ).toBe('Christian Dior Lady Dior Cannage, White')
  })
})
