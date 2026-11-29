import { cloneElement, useId, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface FieldProps {
  label: string
  hint?: ReactNode
  /** A single input/select/textarea; the field wires its id and aria-describedby. */
  children: ReactElement<{ id?: string; 'aria-describedby'?: string }>
  className?: string
}

/** Small caps label above a form control, with an optional hint underneath. */
export function Field({ label, hint, children, className }: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[10px] font-medium tracking-[0.14em] text-ink uppercase"
      >
        {label}
      </label>
      {cloneElement(children, { id, ...(hint ? { 'aria-describedby': hintId } : {}) })}
      {hint && (
        <p id={hintId} className={cn('mt-1.5 text-[10px] text-muted')}>
          {hint}
        </p>
      )}
    </div>
  )
}
