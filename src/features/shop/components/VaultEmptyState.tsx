import { pluralize } from '@/shared/lib/text'
import { TextButton } from '@/shared/ui'
import type { VaultFilters } from '../model/vaultFilters'
import type { Suggestion } from '../model/vaultResults'

interface VaultEmptyStateProps {
  /** Nearest searches that do have results: one filter relaxed at a time. */
  suggestions: readonly Suggestion[]
  onChange: (patch: Partial<VaultFilters>) => void
  onClear: () => void
}

export function VaultEmptyState({ suggestions, onChange, onClear }: VaultEmptyStateProps) {
  return (
    <div className="mx-auto max-w-xl py-24 md:py-28">
      <h3 className="font-serif text-4xl font-normal tracking-tight">Nothing matches, yet.</h3>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        New pieces come into the vault every week, and a new drop opens every Thursday. Until then:
      </p>
      <ul className="mt-4 space-y-2.5">
        {suggestions.map((suggestion) => (
          <li key={suggestion.label}>
            <TextButton arrow onClick={() => onChange(suggestion.patch)}>
              {suggestion.label} · {pluralize(suggestion.count, 'piece')}
            </TextButton>
          </li>
        ))}
        <li>
          <TextButton arrow onClick={onClear}>
            Clear all filters
          </TextButton>
        </li>
      </ul>
    </div>
  )
}
