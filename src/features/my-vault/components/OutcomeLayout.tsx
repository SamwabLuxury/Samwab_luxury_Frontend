import type { ReactNode } from 'react'
import { Link } from '@/shared/router'
import { routes } from '@/shared/config'
import {
  buttonStyles,
  DescriptionList,
  Eyebrow,
  Section,
  TextLink,
  type DescriptionItem,
} from '@/shared/ui'

interface OutcomeLayoutProps {
  /** Small mono line, e.g. "Return · order 2611-0042". */
  step: string
  title: string
  intro: string
  /** Usually a StatusCard. */
  children: ReactNode
  summaryTitle: string
  summary: readonly DescriptionItem[]
}

/** The end of a member flow: what happened, where it stands, and a summary beside it. */
export function OutcomeLayout({
  step,
  title,
  intro,
  children,
  summaryTitle,
  summary,
}: OutcomeLayoutProps) {
  return (
    <Section spacing="lg" containerClassName="grid items-start gap-8 lg:grid-cols-[1fr_300px]">
      <div>
        <p className="font-mono text-[10px] text-gold">{step}</p>
        <h1 className="mt-2 font-serif text-5xl font-normal tracking-tight">{title}</h1>
        <p className="mt-3 text-xs text-ink/80">{intro}</p>
        <div className="mt-6">{children}</div>
      </div>
      <aside className="rounded-[3px] bg-sand p-5">
        <Eyebrow tone="ink">{summaryTitle}</Eyebrow>
        <DescriptionList dividers={false} className="mt-2" items={summary} />
        <Link
          to={routes.myVault}
          className={buttonStyles({ variant: 'outline', className: 'mt-4 h-10 w-full' })}
        >
          Back to My Vault
        </Link>
        <TextLink to={routes.concierge} className="mt-3">
          Questions? Message the concierge
        </TextLink>
      </aside>
    </Section>
  )
}
