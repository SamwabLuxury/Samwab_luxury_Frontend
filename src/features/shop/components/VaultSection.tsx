import { ProductGrid, type Product } from '@/features/catalog'
import { isApiError } from '@/shared/api'
import { pluralize } from '@/shared/lib/text'
import { buttonStyles, Container, TextButton } from '@/shared/ui'
import { useApiVaultResults } from '../model/useApiVaultResults'
import { PAGE_SIZE, useVaultQuery } from '../model/useVaultQuery'
import { describeFilters, hasActiveFilters } from '../model/vaultFilters'
import { useMockVaultResults } from '../model/vaultResults'
import { FilterBar } from './FilterBar'
import { VaultEmptyState } from './VaultEmptyState'

/** Chosen once: the placeholder catalog, or the Samwab API. */
const useVaultResults =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? useApiVaultResults : useMockVaultResults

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
    <section aria-labelledby="vault-heading" className="pt-12 md:pt-20">
      <Container>
        <h2
          id="vault-heading"
          className="font-serif text-[34px] leading-tight font-normal tracking-tight md:text-3xl md:leading-9"
        >
          {title}
        </h2>
        <p className="mt-1.5 font-mono text-[13px] text-muted md:text-[10px]" aria-live="polite">
          {summary}
        </p>
      </Container>

      <div className="mt-5 border-b border-line pb-2 md:mt-6 md:pb-4">
        <Container>
          <FilterBar
            filters={query.filters}
            houses={results.houses}
            onChange={query.setFilters}
            onClear={query.clearFilters}
            matching={results.matching}
            countLabel={
              results.status === 'ready' ? pluralize(results.matching, 'piece') : '\u00a0'
            }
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
              <div className="mt-8 text-center md:hidden">
                <p className="font-mono text-[13px] text-muted">
                  Showing {results.visible.length.toLocaleString('en-US')} of{' '}
                  {results.matching.toLocaleString('en-US')}
                </p>
                <button
                  type="button"
                  onClick={query.showMore}
                  className={buttonStyles({
                    variant: 'outline',
                    size: 'lg',
                    className: 'mt-3 w-full',
                  })}
                >
                  Show {Math.min(PAGE_SIZE, remaining)} more
                </button>
              </div>
            )}
            {remaining > 0 && (
              <div className="mt-10 hidden text-center md:block">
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
