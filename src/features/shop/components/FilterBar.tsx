import { useState } from 'react'
import {
  ChoiceList,
  Dropdown,
  DropdownFooter,
  DropdownSection,
  FilterIcon,
  InlineSelect,
  SearchableChecklist,
  TextButton,
} from '@/shared/ui'
import {
  DESIGNER_LIST_LIMIT,
  KEEPER_OPTIONS,
  PRICE_BANDS,
  PRICE_OPTIONS,
  SORT_OPTIONS,
  type DesignerCount,
  type VaultFilters,
} from '../model/vaultFilters'

interface FilterBarProps {
  filters: VaultFilters
  houses: readonly DesignerCount[]
  onChange: (patch: Partial<VaultFilters>) => void
  onClear: () => void
}

function designerLabel(designers: readonly string[]): string {
  const [first, ...rest] = designers
  if (!first) return 'Designer'
  return rest.length > 0 ? `${first} +${rest.length}` : first
}

/** Vault filter pills and sort, composed from shared dropdown and list primitives. */
export function FilterBar({ filters, houses, onChange, onClear }: FilterBarProps) {
  const [showAllHouses, setShowAllHouses] = useState(false)
  const activeCount =
    filters.designers.length + Number(filters.keeper !== null) + Number(filters.price !== null)

  const keeperChoices = (
    <ChoiceList
      label="Kept by"
      options={KEEPER_OPTIONS}
      value={filters.keeper}
      onChange={(keeper) => onChange({ keeper })}
    />
  )
  const priceChoices = (
    <ChoiceList
      label="Price"
      options={PRICE_OPTIONS}
      value={filters.price}
      onChange={(price) => onChange({ price })}
    />
  )

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Dropdown
          label={activeCount > 0 ? `All filters · ${activeCount}` : 'All filters'}
          variant="primary"
          icon={<FilterIcon className="size-3.5" />}
        >
          {(close) => (
            <>
              <DropdownSection title="Kept by" />
              {keeperChoices}
              <DropdownSection title="Price" />
              {priceChoices}
              <DropdownFooter>
                <TextButton onClick={onClear}>Clear all</TextButton>
                <TextButton onClick={close}>Done</TextButton>
              </DropdownFooter>
            </>
          )}
        </Dropdown>

        <Dropdown
          label={KEEPER_OPTIONS.find((o) => o.value === filters.keeper)?.label ?? 'Kept by'}
          active={filters.keeper !== null}
        >
          {() => keeperChoices}
        </Dropdown>

        <Dropdown label={designerLabel(filters.designers)} active={filters.designers.length > 0}>
          {() => (
            <>
              <SearchableChecklist
                items={houses.map(({ designer, count }) => ({
                  value: designer,
                  label: designer,
                  count,
                }))}
                selected={filters.designers}
                onChange={(designers) => onChange({ designers })}
                searchPlaceholder="Find a house"
                emptyMessage="No houses match."
                collapsedLimit={DESIGNER_LIST_LIMIT}
                expanded={showAllHouses}
              />
              <DropdownFooter>
                {houses.length > DESIGNER_LIST_LIMIT ? (
                  <TextButton onClick={() => setShowAllHouses((value) => !value)}>
                    {showAllHouses ? 'Fewer houses' : `All ${houses.length} houses`}
                  </TextButton>
                ) : (
                  <span className="text-[11px] text-muted">{houses.length} houses</span>
                )}
                <TextButton onClick={() => onChange({ designers: [] })}>Clear</TextButton>
              </DropdownFooter>
            </>
          )}
        </Dropdown>

        <Dropdown
          label={filters.price ? PRICE_BANDS[filters.price].label : 'Price'}
          active={filters.price !== null}
        >
          {() => priceChoices}
        </Dropdown>
      </div>

      <InlineSelect
        label="Sort by"
        options={SORT_OPTIONS}
        value={filters.sort}
        onChange={(sort) => onChange({ sort })}
      />
    </div>
  )
}
