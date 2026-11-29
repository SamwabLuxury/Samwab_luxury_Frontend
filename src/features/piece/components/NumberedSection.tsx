import type { ReactNode } from 'react'
import { Eyebrow, Section } from '@/shared/ui'

interface NumberedSectionProps {
  numeral: string
  eyebrow: string
  title: string
  children: ReactNode
}

/** "I · Seven marks, each on the map": a roman-numbered chapter of the piece page. */
export function NumberedSection({ numeral, eyebrow, title, children }: NumberedSectionProps) {
  return (
    <Section className="border-t border-line">
      <div className="flex items-start gap-4">
        <span aria-hidden className="font-serif text-3xl leading-none text-ink">
          {numeral}
        </span>
        <div>
          <Eyebrow tone="muted">{eyebrow}</Eyebrow>
          <h2 className="mt-1 font-serif text-2xl font-normal tracking-tight md:text-3xl">
            {title}
          </h2>
        </div>
      </div>
      <div className="mt-10">{children}</div>
    </Section>
  )
}
