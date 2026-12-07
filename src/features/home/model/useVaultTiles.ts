import { useMemo } from 'react'
import { getListingFacets } from '@/features/catalog'
import { useQuery } from '@/shared/api'
import { routes } from '@/shared/config'
import type { MediaAsset } from '@/shared/ui'
import type { CarouselTile } from '../components/VaultCarousel'
import { vaultTiles } from '../data/home.content'

/** What a tile shows in the shop; null when it has no filter the API can apply yet. */
export interface VaultTileFilter {
  category?: string
  price?: 'under-5000'
  condition?: 'new'
  /** "week": put on sale in the last 7 days. */
  fresh?: 'week'
}

export interface VaultTile {
  id: string
  label: string
  filter: VaultTileFilter | null
  image: MediaAsset
}

/** The shop, filtered as the tile says (the shop reads these from its URL). */
export function shopHref(filter: VaultTileFilter | null): string {
  const params = new URLSearchParams(
    Object.entries(filter ?? {}).filter((entry): entry is [string, string] => Boolean(entry[1])),
  )
  const query = params.toString()
  return `${routes.shop}${query ? `?${query}` : ''}`
}

const toCarouselTile = (tile: VaultTile): CarouselTile => ({
  id: tile.id,
  label: tile.label,
  href: shopHref(tile.filter),
  image: tile.image,
})

const allTiles = vaultTiles.map(toCarouselTile)

function useMockVaultTiles(): readonly CarouselTile[] {
  return allTiles
}

/**
 * With the API, a tile shows only if it leads somewhere: it has a filter the API can apply, and a
 * category tile's category has pieces in the shop right now (counted by /listings/facets/; no
 * Watches yet).
 */
function useApiVaultTiles(): readonly CarouselTile[] {
  const facets = useQuery('facets:{}', (signal) => getListingFacets({}, signal))
  return useMemo(() => {
    const stocked = new Set(
      facets.data?.categories
        .filter((category) => category.count > 0)
        .map((category) => category.slug),
    )
    return vaultTiles
      .filter((tile) => tile.filter !== null)
      .filter((tile) => !tile.filter?.category || stocked.has(tile.filter.category))
      .map(toCarouselTile)
  }, [facets.data])
}

export const useVaultTiles =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? useApiVaultTiles : useMockVaultTiles
