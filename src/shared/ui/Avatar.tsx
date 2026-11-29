import { cn } from '@/shared/lib/cn'

const sizes = {
  sm: 'size-7 text-[11px]',
  md: 'size-10 text-sm',
} as const

/** Initials in a gold-ringed circle. */
export function Avatar({
  initials,
  size = 'sm',
  className,
}: {
  initials: string
  size?: keyof typeof sizes
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-gold-soft bg-sand font-serif text-ink',
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  )
}
