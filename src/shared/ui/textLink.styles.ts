import { cn } from '@/shared/lib/cn'

export type TextLinkSize = 'xs' | 'sm'

const sizes: Record<TextLinkSize, string> = {
  xs: 'text-[11px]',
  sm: 'text-xs',
}

/** Underlined inline action. Shared by links and buttons so both look identical. */
export function textLinkStyles(size: TextLinkSize = 'xs', className?: string): string {
  return cn(
    'inline-flex items-center gap-1.5 text-ink underline decoration-ink/40 underline-offset-4',
    'transition-colors hover:decoration-ink',
    sizes[size],
    className,
  )
}
