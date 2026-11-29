import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/shared/lib/cn'
import { Container } from './Container'

export type SectionSpacing = 'none' | 'sm' | 'md' | 'lg'
export type SectionTone = 'default' | 'sand' | 'espresso'

const spacing: Record<SectionSpacing, string> = {
  none: '',
  sm: 'py-14 md:py-16',
  md: 'py-16 md:py-20',
  lg: 'py-16 md:py-24',
}

const tones: Record<SectionTone, string> = {
  default: '',
  sand: 'bg-sand',
  espresso: 'bg-espresso text-cream',
}

type SectionProps = ComponentPropsWithoutRef<'section'> & {
  spacing?: SectionSpacing
  tone?: SectionTone
  /** Wrap children in the page Container (default). Turn off for full-bleed content. */
  contained?: boolean
  containerClassName?: string
}

/** Page band with consistent vertical rhythm and an optional background tone. */
export function Section({
  spacing: space = 'md',
  tone = 'default',
  contained = true,
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  return (
    <section className={cn(spacing[space], tones[tone], className)} {...props}>
      {contained ? <Container className={containerClassName}>{children}</Container> : children}
    </section>
  )
}
