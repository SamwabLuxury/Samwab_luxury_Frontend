import { cn } from '@/shared/lib/cn'

/** The SAMWAB logotype. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-serif text-2xl font-normal tracking-[0.28em] uppercase', className)}>
      Samwab
    </span>
  )
}

const monogramSizes = {
  xs: 'size-3.5 text-[8px]',
  md: 'size-9 text-lg',
} as const

/** Square "S" monogram: beside the wordmark, and as the passport mark on documents. */
export function Monogram({
  size = 'md',
  className,
}: {
  size?: keyof typeof monogramSizes
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center border border-current font-serif',
        monogramSizes[size],
        className,
      )}
    >
      S
    </span>
  )
}
