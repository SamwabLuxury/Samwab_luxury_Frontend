import { useCallback, useMemo } from 'react'
import { useSearchParams } from '@/shared/router'
import {
  DEFAULT_FILTERS,
  PARAM,
  parseFilters,
  writeFilters,
  type VaultFilters,
} from './vaultFilters'
import { PAGE_SIZE, visibleCountFrom } from './vaultQueries'

export { FIRST_PAGE, PAGE_SIZE } from './vaultQueries'

/**
 * Filter, sort and "show more" state for the vault, kept in the URL so a list can be shared
 * and the member lands where they left off when they come back.
 */
export function useVaultQuery() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])

  const visibleCount = visibleCountFrom(params)

  const setFilters = useCallback(
    (patch: Partial<VaultFilters>) => {
      setParams(
        (current) => {
          const next = writeFilters(current, { ...parseFilters(current), ...patch })
          next.delete(PARAM.show) // a new result set starts from the first page
          return next
        },
        { preventScrollReset: true, replace: true },
      )
    },
    [setParams],
  )

  const clearFilters = useCallback(
    () => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort }),
    [setFilters, filters.sort],
  )

  const showMore = useCallback(() => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.set(PARAM.show, String(visibleCount + PAGE_SIZE))
        return next
      },
      { preventScrollReset: true, replace: true },
    )
  }, [setParams, visibleCount])

  return { filters, visibleCount, setFilters, clearFilters, showMore }
}
