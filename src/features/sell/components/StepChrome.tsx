import type { ReactNode } from 'react'
import { useNavigate } from '@/shared/router'
import { paths } from '@/shared/config'
import { Button, TextLink } from '@/shared/ui'
import { SELL_STEPS, type SellStepId } from '../data/sell.data'
import { useSellDraft } from '../model/draft'

/** "I · The piece" eyebrow, title and intro at the top of a step. */
export function StepHeader({
  step,
  title,
  intro,
}: {
  step: SellStepId
  title: string
  intro: ReactNode
}) {
  const meta = SELL_STEPS.find((candidate) => candidate.id === step)
  return (
    <header>
      <p className="text-[10px] tracking-[0.16em] text-gold uppercase">
        {meta?.numeral} · {meta?.title}
      </p>
      <h1 className="mt-3 font-serif text-4xl font-normal tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-3 text-xs text-ink/80">{intro}</p>
    </header>
  )
}

interface StepFooterProps {
  step: SellStepId
  back: { label: string; to: string }
  continueLabel: string
  /** Where "continue" goes; defaults to the next step. */
  next?: string
  disabled?: boolean
  /** Shown beside the button, e.g. why it is disabled. */
  hint?: string | undefined
}

/** Back link and continue button; continuing marks the step done. */
export function StepFooter({
  step,
  back,
  continueLabel,
  next,
  disabled = false,
  hint,
}: StepFooterProps) {
  const { complete } = useSellDraft()
  const navigate = useNavigate()
  const index = SELL_STEPS.findIndex((candidate) => candidate.id === step)
  const target = next ?? paths.sellStep(SELL_STEPS[index + 1]?.id ?? 'declare')

  return (
    <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
      <TextLink to={back.to}>{back.label}</TextLink>
      <div className="flex items-center gap-4">
        {hint && <span className="text-[10px] text-muted">{hint}</span>}
        <Button
          className="h-10 px-5"
          disabled={disabled}
          onClick={() => {
            complete(step)
            navigate(target)
          }}
        >
          {continueLabel}
        </Button>
      </div>
    </div>
  )
}
