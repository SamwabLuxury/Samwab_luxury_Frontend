import { useId, useState, type FormEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import { buttonStyles } from '@/shared/ui'

export type EmailSignupVariant = 'hero' | 'light' | 'footer'

interface EmailSignupFormProps {
  variant: EmailSignupVariant
  buttonLabel?: string
  placeholder?: string
  /** Visible label above the field. Omit to keep the label for screen readers only. */
  label?: string
  /** Persists the address. Until a newsletter API exists, submissions only show the confirmation. */
  onSubmit?: (email: string) => void | Promise<void>
  className?: string
}

const fieldStyles: Record<EmailSignupVariant, string> = {
  hero: 'border-gold-soft/50 bg-black/10 text-white placeholder:text-white/60 focus:border-gold-soft',
  light: 'border-line bg-white text-ink placeholder:text-muted focus:border-gold',
  footer:
    'border-transparent bg-transparent text-cream placeholder:text-cream/40 focus:border-transparent',
}

export function EmailSignupForm({
  variant,
  buttonLabel = 'Join the list',
  placeholder = 'you@example.com',
  label,
  onSubmit,
  className,
}: EmailSignupFormProps) {
  const inputId = useId()
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = new FormData(event.currentTarget).get('email')
    if (typeof email !== 'string') return
    await onSubmit?.(email)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <p
        role="status"
        className={cn('text-xs', variant === 'light' ? 'text-ink' : 'text-cream', className)}
      >
        You’re on the list. We’ll write before the doors open.
      </p>
    )
  }

  const isFooter = variant === 'footer'

  return (
    <form onSubmit={handleSubmit} className={cn('w-full', className)}>
      <label
        htmlFor={inputId}
        className={cn(
          label ? 'mb-1.5 block text-micro tracking-[0.12em] text-muted uppercase' : 'sr-only',
        )}
      >
        {label ?? 'Email address'}
      </label>
      <div className={cn('flex', isFooter ? 'border border-gold/60' : 'gap-2')}>
        <input
          id={inputId}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={placeholder}
          className={cn(
            'h-10 min-w-0 flex-1 rounded-[2px] border px-3 text-xs focus:outline-none',
            fieldStyles[variant],
          )}
        />
        <button
          type="submit"
          className={
            isFooter
              ? 'px-4 text-micro tracking-[0.12em] text-gold uppercase hover:text-gold-soft'
              : buttonStyles({ variant: 'primary' })
          }
        >
          {buttonLabel}
        </button>
      </div>
    </form>
  )
}
