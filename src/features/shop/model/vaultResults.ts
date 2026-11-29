import { useMemo } from 'react'
import type { Product } from '@/features/catalog'
import {
  applyFilters,
  countByDesigner,
  describeFilters,
  type DesignerCount,
  type VaultFilters,
} from './vaultFilters'

/** A nearby search that does have results, offered when nothing matches. */
export interface Suggestion {
  label: string
  count: number
  patch: Partial<VaultFilters>
}

/** What the vault grid shows, whichever source it comes from. */
export interface VaultResults {
  status: 'loading' | 'ready' | 'error'
  error: unknown
  retry: () => void
  /** The pieces on screen now. */
  visible: readonly Product[]
  /** How many pieces match the filters, across every page. */
  matching: number
  /** Everything in the vault, before filters. */
  inventoryTotal: number
  houses: readonly DesignerCount[]
  suggestions: readonly Suggestion[]
}

/** The relaxed searches worth offering for a set of filters, without their counts. */
export function suggestionCandidates(filters: VaultFilters): Omit<Suggestion, 'count'>[] {
  const candidates: Omit<Suggestion, 'count'>[] = []
  if (filters.designers.length > 0 && (filters.price || filters.keeper)) {
    candidates.push({
      label: `See ${describeFilters({ ...filters, price: null, keeper: null }).join(', ')} at any price`,
      patch: { price: null, keeper: null },
    })
  }
  if (filters.price && filters.designers.length > 0) {
    const [band] = describeFilters({ ...filters, designers: [], keeper: null })
    candidates.push({ label: `See everything ${band}`, patch: { designers: [], keeper: null } })
  }
  return candidates
}

const noop = () => undefined

/** Vault results from data already in memory (the placeholder catalog). */
export function useMockVaultResults(
  inventory: readonly Product[],
  filters: VaultFilters,
  visibleCount: number,
): VaultResults {
  return useMemo(() => {
    const results = applyFilters(inventory, filters)
    return {
      status: 'ready',
      error: null,
      retry: noop,
      visible: results.slice(0, visibleCount),
      matching: results.length,
      inventoryTotal: inventory.length,
      houses: countByDesigner(inventory),
      suggestions: suggestionCandidates(filters)
        .map((candidate) => ({
          ...candidate,
          count: applyFilters(inventory, { ...filters, ...candidate.patch }).length,
        }))
        .filter((suggestion) => suggestion.count > 0),
    }
  }, [inventory, filters, visibleCount])
}
