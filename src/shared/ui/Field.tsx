import { cloneElement, useId, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface FieldProps {
  label: string
  hint?: ReactNode
  /** Shown in place of the hint, in red, and marks the control invalid. */
  error?: ReactNode
  /** A single input/select/textarea; the field wires its id, description and validity. */
  children: ReactElement<{
    id?: string
    'aria-describedby'?: string
    'aria-invalid'?: boolean
  }>
  className?: string
}

/** Small caps label above a form control, with an optional hint or error underneath. */
export function Field({ label, hint, error, children, className }: FieldProps) {
  const id = useId()
  const noteId = `${id}-note`
  const note = error ?? hint
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 block text-[13px] font-medium tracking-[0.14em] text-ink uppercase md:mb-1.5 md:text-[10px]"
      >
        {label}
      </label>
      {cloneElement(children, {
        id,
        ...(note ? { 'aria-describedby': noteId } : {}),
        ...(error ? { 'aria-invalid': true } : {}),
      })}
      {note && (
        <p
          id={noteId}
          role={error ? 'alert' : undefined}
          className={cn('mt-1.5 text-[13px] md:text-[10px]', error ? 'text-danger' : 'text-muted')}
        >
          {note}
        </p>
      )}
    </div>
  )
}
