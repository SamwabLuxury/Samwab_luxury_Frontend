import { useId } from 'react'
import type { Choice } from './ChoiceList'

interface RadioGroupProps<T extends string> {
  legend: string
  options: readonly Choice<T>[]
  value: T | undefined
  onChange: (value: T) => void
  /** Shown under the options, e.g. a validation message. */
  error?: string | undefined
  legendClassName?: string
}

export function RadioGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
  error,
  legendClassName = 'text-[10px] font-medium tracking-[0.16em] text-ink uppercase',
}: RadioGroupProps<T>) {
  const name = useId()
  return (
    <fieldset>
      <legend className={legendClassName}>{legend}</legend>
      <div className="mt-3 space-y-2.5">
        {options.map((option) => (
          <label key={option.value} className="flex cursor-pointer items-center gap-3 text-xs">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="size-4 accent-espresso"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[11px] text-red-800">
          {error}
        </p>
      )}
    </fieldset>
  )
}
