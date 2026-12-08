import { cn } from '@/shared/lib/cn'

/**
 * Shared look of single-line inputs; red border when aria-invalid. Phones get 48 px fields and
 * 16 px text (the Figma · mobile forms; under 16 px, iPhones zoom in on focus).
 */
export const textInputStyles = cn(
  'h-12 w-full rounded-[2px] border border-ink/60 bg-white px-4 text-base text-ink',
  'md:h-10 md:border-line md:px-3 md:text-xs',
  'placeholder:text-muted focus:border-gold focus:outline-none',
  'aria-invalid:border-danger',
)
