import { listBrands } from '@/features/catalog'
import { useQuery } from '@/shared/api'

export interface BrandChoice {
  slug: string
  name: string
}

const PLACEHOLDER: BrandChoice[] = [
  { slug: 'chanel', name: 'Chanel' },
  { slug: 'dior', name: 'Dior' },
  { slug: 'gucci', name: 'Gucci' },
  { slug: 'hermes', name: 'Hermès' },
  { slug: 'louis-vuitton', name: 'Louis Vuitton' },
]

/** The houses she can pick on S2 (optional): the API's brands, A to Z. */
export function useSellBrands(): BrandChoice[] {
  const api = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'
  const result = useQuery(api ? 'sell-brands' : null, async (signal) =>
    (await listBrands(signal)).items
      .map((brand) => ({ slug: brand.slug, name: brand.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  )
  return api ? (result.data ?? []) : PLACEHOLDER
}
