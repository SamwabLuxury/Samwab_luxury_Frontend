import { ProductGrid, type Product } from '@/features/catalog'
import { isApiError } from '@/shared/api'
import { env } from '@/shared/config'
import { pluralize } from '@/shared/lib/text'
import { Container, TextButton } from '@/shared/ui'
import { useApiVaultResults } from '../model/useApiVaultResults'
import { PAGE_SIZE, useVaultQuery } from '../model/useVaultQuery'
import { describeFilters, hasActiveFilters } from '../model/vaultFilters'
import { useMockVaultResults } from '../model/vaultResults'
import { FilterBar } from './FilterBar'
import { VaultEmptyState } from './VaultEmptyState'

/** Chosen once: the placeholder catalog, or the Samwab API. */
const useVaultResults = env.dataSource === 'api' ? useApiVaultResults : useMockVaultResults

interface VaultSectionProps {
  /** The placeholder catalog; ignored when data comes from the API. */
  inventory: readonly Product[]
  title?: string
}

/** Filterable, paginated grid of everything on sale between drops. */
export function VaultSection({ inventory, title = 'The rest of the vault' }: VaultSectionProps) {
  const query = useVaultQuery()
  const results = useVaultResults(inventory, query.filters, query.visibleCount)
  const remaining = Math.max(0, results.matching - results.visible.length)

  const summary =
    results.status === 'loading'
      ? 'Opening the vault…'
      : hasActiveFilters(query.filters)
        ? [pluralize(results.matching, 'piece'), ...describeFilters(query.filters)].join(' · ')
        : `${pluralize(results.inventoryTotal, 'piece')}, always on sale between drops`

  return (
    <section aria-labelledby="vault-heading" className="pt-20">
      <Container>
        <h2 id="vault-heading" className="font-serif text-3xl font-normal tracking-tight">
          {title}
        </h2>
        <p className="mt-1.5 font-mono text-[10px] text-muted" aria-live="polite">
          {summary}
        </p>
      </Container>

      <div className="mt-6 border-b border-line pb-4">
        <Container>
          <FilterBar
            filters={query.filters}
            houses={results.houses}
            onChange={query.setFilters}
            onClear={query.clearFilters}
          />
        </Container>
      </div>

      <Container>
        {results.status === 'error' ? (
          <div role="alert" className="mx-auto max-w-xl py-24 text-center">
            <p className="font-serif text-2xl">The vault didn’t open.</p>
            <p className="mt-2 text-xs text-muted">
              {isApiError(results.error) ? results.error.message : 'Please try again.'}
            </p>
            <TextButton className="mt-4" onClick={results.retry}>
              Try again
            </TextButton>
          </div>
        ) : results.status === 'loading' ? (
          <div aria-busy="true" className="py-24 text-center text-xs text-muted">
            Opening the vault. After a quiet spell this can take up to a minute.
          </div>
        ) : results.matching === 0 ? (
          <VaultEmptyState
            suggestions={results.suggestions}
            onChange={query.setFilters}
            onClear={query.clearFilters}
          />
        ) : (
          <div className="pt-6 pb-16">
            <ProductGrid products={results.visible} zoomable />
            {remaining > 0 && (
              <div className="mt-10 text-center">
                <TextButton size="sm" onClick={query.showMore}>
                  Show {Math.min(PAGE_SIZE, remaining)} more · {remaining.toLocaleString('en-US')}{' '}
                  left
                </TextButton>
                <p className="mt-2 text-[10px] text-muted">
                  Lists keep your place: come back and you land where you left off.
                </p>
              </div>
            )}
          </div>
        )}
      </Container>
    </section>
  )
}
