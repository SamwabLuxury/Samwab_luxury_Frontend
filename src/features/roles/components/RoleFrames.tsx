import type { ReactNode } from 'react'
import { padNumber } from '@/shared/lib/text'
import {
  Button,
  DescriptionList,
  Eyebrow,
  Seal,
  Section,
  StepList,
  type DescriptionItem,
  type ProgressStep,
} from '@/shared/ui'

interface RoleIntroProps {
  eyebrow: string
  title: string
  intro: string
  points: readonly { title: string; body: string }[]
  cardTitle: string
  requirements: readonly { title: string; body: string; done?: boolean }[]
  startLabel: string
  onStart: () => void
  footnote: string
}

/** First screen of becoming a seller or bidder: how it works, and what it takes. */
export function RoleIntro({
  eyebrow,
  title,
  intro,
  points,
  cardTitle,
  requirements,
  startLabel,
  onStart,
  footnote,
}: RoleIntroProps) {
  return (
    <Section spacing="lg" containerClassName="grid items-start gap-10 lg:grid-cols-[1fr_340px]">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-tight">{title}</h1>
        <p className="mt-3 max-w-lg text-xs text-ink/80">{intro}</p>
        <ol className="mt-6 max-w-lg divide-y divide-line border-y border-line">
          {points.map((point, index) => (
            <li key={point.title} className="grid grid-cols-[32px_1fr] py-3 text-[11px]">
              <span className="font-mono text-[10px] text-gold">{padNumber(index + 1)}</span>
              <span>
                <span className="block text-xs text-ink">{point.title}</span>
                <span className="block text-muted">{point.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <aside className="border border-ink/60 bg-white p-5">
        <h2 className="font-serif text-xl">{cardTitle}</h2>
        <ol className="mt-3 divide-y divide-line border-t border-line">
          {requirements.map((item, index) => (
            <li key={item.title} className="grid grid-cols-[20px_1fr] py-3 text-[11px]">
              <span className="font-mono text-[10px] text-muted">
                {item.done ? '✓' : index + 1}
              </span>
              <span>
                <span className="block text-xs text-ink">{item.title}</span>
                <span className="block text-muted">{item.body}</span>
              </span>
            </li>
          ))}
        </ol>
        <Button className="mt-2 h-11 w-full" onClick={onStart}>
          {startLabel}
        </Button>
        <p className="mt-3 text-[10px] text-muted">{footnote}</p>
      </aside>
    </Section>
  )
}

interface OnboardingFrameProps {
  railTitle: string
  rail: readonly ProgressStep[]
  step: string
  title: string
  intro: string
  children: ReactNode
}

/** One onboarding step: progress rail on the left, the step on the right. */
export function OnboardingFrame({
  railTitle,
  rail,
  step,
  title,
  intro,
  children,
}: OnboardingFrameProps) {
  return (
    <div className="grid min-h-[60vh] lg:grid-cols-[260px_1fr]">
      <aside className="bg-sand px-6 py-10 md:px-10">
        <Eyebrow tone="ink">{railTitle}</Eyebrow>
        <StepList steps={rail} className="mt-6" />
      </aside>
      <div className="px-6 py-10 md:px-12">
        <div className="max-w-xl">
          <p className="text-[10px] tracking-[0.16em] text-gold uppercase">{step}</p>
          <h1 className="mt-3 font-serif text-4xl font-normal">{title}</h1>
          <p className="mt-2 text-xs text-ink/80">{intro}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

interface RoleStampProps {
  role: string
  stampedOn: string
  title: string
  intro: string
  summary?: readonly DescriptionItem[]
  seals?: readonly string[]
  actions: ReactNode
}

/** The finish line: a role's seal, stamped with the date. */
export function RoleStamp({
  role,
  stampedOn,
  title,
  intro,
  summary,
  seals,
  actions,
}: RoleStampProps) {
  return (
    <Section spacing="lg" className="text-center">
      <div className="flex justify-center">
        <Seal value={role} size="lg" label={`${role} stamp`} />
      </div>
      <p className="mt-4 text-[10px] tracking-[0.18em] text-gold uppercase">Stamped {stampedOn}</p>
      <h1 className="mt-3 font-serif text-5xl font-normal tracking-tight">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-xs text-ink/80">{intro}</p>
      {summary && (
        <DescriptionList
          className="mx-auto mt-6 max-w-sm border border-line bg-white px-4 text-left"
          items={summary}
        />
      )}
      {seals && (
        <ul className="mt-6 flex justify-center gap-3">
          {seals.map((seal) => (
            <li key={seal}>
              <Seal caption={seal} size="md" />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">{actions}</div>
    </Section>
  )
}
