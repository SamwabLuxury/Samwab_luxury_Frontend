import { useState } from 'react'

export interface ChecklistItem {
  value: string
  label: string
  /** Optional trailing figure, e.g. how many results the option has. */
  count?: number
}

interface SearchableChecklistProps {
  items: readonly ChecklistItem[]
  selected: readonly string[]
  onChange: (selected: string[]) => void
  searchPlaceholder: string
  /** Show only the first N items until the user searches or `expanded` is set. */
  collapsedLimit?: number
  expanded?: boolean
  emptyMessage?: string
}

/** Multi-select checklist with a filter box, for long option lists such as designers. */
export function SearchableChecklist({
  items,
  selected,
  onChange,
  searchPlaceholder,
  collapsedLimit,
  expanded = false,
  emptyMessage = 'No matches.',
}: SearchableChecklistProps) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLocaleLowerCase()
  const matches = items.filter((item) => item.label.toLocaleLowerCase().includes(needle))
  const shown = expanded || needle || !collapsedLimit ? matches : matches.slice(0, collapsedLimit)

  function toggle(value: string) {
    onChange(
      selected.includes(value)
        ? selected.filter((existing) => existing !== value)
        : [...selected, value],
    )
  }

  return (
    <div>
      <label className="block border-b border-line px-4 py-2.5">
        <span className="sr-only">{searchPlaceholder}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder}
          className="w-full bg-transparent text-xs text-ink placeholder:text-muted focus:outline-none max-md:min-h-8 max-md:text-base"
        />
      </label>
      <ul className="max-h-64 overflow-y-auto py-1.5">
        {shown.map((item) => (
          <li key={item.value}>
            <label className="flex cursor-pointer items-center gap-3 px-4 py-1.5 text-xs hover:bg-cream max-md:min-h-11 max-md:text-[15px]">
              <input
                type="checkbox"
                checked={selected.includes(item.value)}
                onChange={() => toggle(item.value)}
                className="size-3.5 accent-espresso max-md:size-5"
              />
              <span className="flex-1">{item.label}</span>
              {item.count !== undefined && (
                <span className="text-[10px] text-muted tabular-nums max-md:text-[13px]">
                  {item.count}
                </span>
              )}
            </label>
          </li>
        ))}
        {shown.length === 0 && <li className="px-4 py-2 text-xs text-muted">{emptyMessage}</li>}
      </ul>
    </div>
  )
}
