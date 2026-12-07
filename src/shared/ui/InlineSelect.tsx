import { useId } from 'react'
import type { Choice } from './ChoiceList'
import { ChevronDownIcon } from './icons'

interface InlineSelectProps<T extends string> {
  label: string
  options: readonly Choice<T>[]
  value: T
  onChange: (value: T) => void
}

/** Compact native select that reads as text, e.g. "Sort by Newest in vault ⌄". */
export function InlineSelect<T extends string>({
  label,
  options,
  value,
  onChange,
}: InlineSelectProps<T>) {
  const id = useId()
  return (
    <div className="flex min-h-11 items-center gap-1.5 text-[13px] md:min-h-0 md:text-[11px]">
      <label htmlFor={id} className="text-muted">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className="appearance-none bg-transparent pr-4 font-medium text-ink focus:outline-none"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-0 size-3 -translate-y-1/2" />
      </div>
    </div>
  )
}
