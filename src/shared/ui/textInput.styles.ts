import { cn } from '@/shared/lib/cn'

/** Shared look of single-line inputs; red border when aria-invalid. */
export const textInputStyles = cn(
  'h-10 w-full rounded-[2px] border border-line bg-white px-3 text-xs text-ink',
  'placeholder:text-muted focus:border-gold focus:outline-none',
  'aria-invalid:border-danger',
)
