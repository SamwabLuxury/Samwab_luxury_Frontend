import { cn } from '@/shared/lib/cn'

export interface Choice<T extends string> {
  value: T
  label: string
}

interface ChoiceListProps<T extends string> {
  label: string
  options: readonly Choice<T>[]
  value: T | null
  /** Receives `null` when the selected option is chosen again (deselect). */
  onChange: (value: T | null) => void
}

/** Single-choice list for menus and panels; choosing the selected option clears it. */
export function ChoiceList<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceListProps<T>) {
  return (
    <ul role="listbox" aria-label={label} className="py-1.5">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <li key={option.value} role="option" aria-selected={selected}>
            <button
              type="button"
              onClick={() => onChange(selected ? null : option.value)}
              className={cn(
                'flex w-full items-center gap-3 px-4 py-1.5 text-left text-xs hover:bg-cream max-md:min-h-11 max-md:text-[15px]',
                selected && 'font-medium',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'size-3.5 rounded-full border',
                  selected
                    ? 'border-espresso bg-espresso ring-2 ring-white ring-inset'
                    : 'border-ink/40',
                )}
              />
              {option.label}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
