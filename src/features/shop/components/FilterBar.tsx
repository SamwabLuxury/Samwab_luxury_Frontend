import { useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import {
  ChevronDownIcon,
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
import { FilterSheet, FilterSheetSection } from './FilterSheet'

interface FilterBarProps {
  filters: VaultFilters
  houses: readonly DesignerCount[]
  onChange: (patch: Partial<VaultFilters>) => void
  onClear: () => void
  /** How many pieces match: "1,284 pieces" beside the sort on phones, "Show N pieces". */
  matching: number
  /** The count as phones show it beside the sort, e.g. "1,284 pieces". */
  countLabel: ReactNode
}

function designerLabel(designers: readonly string[]): string {
  const [first, ...rest] = designers
  if (!first) return 'Designer'
  return rest.length > 0 ? `${first} +${rest.length}` : first
}

/**
 * Vault filter pills and sort. Computers: each pill opens its own panel. Phones (Figma 02 ·
 * mobile): the pills scroll sideways in one row and open the Filters sheet; the count and the
 * sort sit on the row below.
 */
export function FilterBar({
  filters,
  houses,
  onChange,
  onClear,
  matching,
  countLabel,
}: FilterBarProps) {
  const [showAllHouses, setShowAllHouses] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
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

  const designerChoices = (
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
  )
  const sort = (
    <InlineSelect
      label="Sort by"
      options={SORT_OPTIONS}
      value={filters.sort}
      onChange={(value) => onChange({ sort: value })}
    />
  )
  const phonePills = [
    {
      label: activeCount > 0 ? `All filters · ${activeCount}` : 'All filters',
      primary: true,
      active: false,
    },
    {
      label: KEEPER_OPTIONS.find((o) => o.value === filters.keeper)?.label ?? 'Kept by',
      primary: false,
      active: filters.keeper !== null,
    },
    {
      label: designerLabel(filters.designers),
      primary: false,
      active: filters.designers.length > 0,
    },
    {
      label: filters.price ? PRICE_BANDS[filters.price].label : 'Price',
      primary: false,
      active: filters.price !== null,
    },
  ]

  return (
    <>
      <div className="md:hidden">
        <ul className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4">
          {phonePills.map((pill) => (
            <li key={pill.label} className="shrink-0">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setSheetOpen(true)}
                className={cn(
                  'flex h-11 items-center gap-2 rounded-full border px-4 text-[15px] whitespace-nowrap',
                  pill.primary
                    ? 'border-espresso bg-espresso text-cream'
                    : pill.active
                      ? 'border-ink/70 bg-white text-ink'
                      : 'border-transparent bg-sand text-ink',
                )}
              >
                {pill.primary && <FilterIcon className="size-4" />}
                {pill.label}
                {!pill.primary && <ChevronDownIcon className="size-3.5" />}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="font-mono text-[13px] text-muted">{countLabel}</p>
          {sort}
        </div>
        {sheetOpen && (
          <FilterSheet matching={matching} onClear={onClear} onClose={() => setSheetOpen(false)}>
            <FilterSheetSection title="Kept by">{keeperChoices}</FilterSheetSection>
            <FilterSheetSection title="Designer">{designerChoices}</FilterSheetSection>
            <FilterSheetSection title="Price">{priceChoices}</FilterSheetSection>
          </FilterSheet>
        )}
      </div>
      <DesktopBar>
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
                {designerChoices}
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

        {sort}
      </DesktopBar>
    </>
  )
}

function DesktopBar({ children }: { children: ReactNode }) {
  return (
    <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">{children}</div>
  )
}
