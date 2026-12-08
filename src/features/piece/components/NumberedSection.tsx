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
        <span
          aria-hidden
          className="mt-7 font-serif text-[52px] leading-none text-ink md:mt-0 md:text-3xl"
        >
          {numeral}
        </span>
        <div>
          <Eyebrow tone="muted">{eyebrow}</Eyebrow>
          <h2 className="mt-2 font-serif text-[38px] leading-[1.15] font-normal tracking-tight md:mt-1 md:text-3xl md:leading-tight">
            {title}
          </h2>
        </div>
      </div>
      <div className="mt-8 md:mt-10">{children}</div>
    </Section>
  )
}
