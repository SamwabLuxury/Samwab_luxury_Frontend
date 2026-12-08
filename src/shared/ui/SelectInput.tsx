import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/shared/lib/cn'
import type { Choice } from './ChoiceList'
import { ChevronDownIcon } from './icons'

type SelectInputProps = Omit<ComponentPropsWithRef<'select'>, 'children'> & {
  options: readonly Choice<string>[]
  placeholder?: string
}

/** Full-width native select styled like TextInput. */
export function SelectInput({ options, placeholder, className, ...props }: SelectInputProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          'h-12 w-full appearance-none rounded-[2px] border border-ink/60 bg-white pr-9 pl-4 text-base text-ink md:h-10 md:border-line md:pl-3 md:text-xs',
          'focus:border-gold focus:outline-none',
          className,
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted" />
    </div>
  )
}
