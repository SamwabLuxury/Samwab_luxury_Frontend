import type { ComponentPropsWithoutRef, ElementType } from 'react'
import { cn } from '@/shared/lib/cn'

export type EyebrowTone = 'gold' | 'ink' | 'muted' | 'light'

const tones: Record<EyebrowTone, string> = {
  // Gold-deep: the Figma's gold is under 3:1 on cream, too faint for small text (WCAG AA).
  gold: 'text-gold-deep',
  ink: 'text-ink',
  muted: 'text-muted',
  light: 'text-white/75',
}

type EyebrowProps = ComponentPropsWithoutRef<'p'> & {
  tone?: EyebrowTone
  /** Render as a heading when the label titles a section, e.g. as="h2". */
  as?: ElementType
}

/** Tiny tracked uppercase label: above headings, or as a compact section title. */
export function Eyebrow({ tone = 'gold', as: Component = 'p', className, ...props }: EyebrowProps) {
  return (
    <Component
      className={cn(
        'text-[13px] font-medium tracking-[0.14em] uppercase md:text-micro md:tracking-[0.18em]',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
