import { cn } from '@/shared/lib/cn'

export type ProgressState = 'done' | 'current' | 'upcoming'

export interface ProgressStep {
  id: string
  label: string
  /** Small mono line, usually a date ("THU 19 NOV"). */
  caption?: string
  state: ProgressState
}

interface ProgressTrackProps {
  steps: readonly ProgressStep[]
  /** `labels-below` shows caption then label under each dot; `labels-above` puts the label on top. */
  variant?: 'labels-below' | 'labels-above'
  className?: string
}

const dot: Record<ProgressState, string> = {
  done: 'border-ink bg-ink',
  current: 'border-gold bg-gold',
  upcoming: 'border-ink/40 bg-paper',
}

/** Horizontal milestone track for orders and custody. */
export function ProgressTrack({ steps, variant = 'labels-below', className }: ProgressTrackProps) {
  return (
    <ol
      className={cn('grid', className)}
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1
        const lineDone = step.state === 'done'
        return (
          <li
            key={step.id}
            aria-current={step.state === 'current' ? 'step' : undefined}
            className="flex flex-col text-[10px]"
          >
            {variant === 'labels-above' && (
              <span
                className={cn(
                  'mb-1.5 truncate',
                  step.state === 'upcoming' ? 'text-muted' : 'text-ink',
                )}
              >
                {step.label}
              </span>
            )}
            <span className="relative flex h-2.5 items-center">
              <span
                aria-hidden
                className={cn('z-10 size-2.5 shrink-0 rounded-full border', dot[step.state])}
              />
              {!isLast && (
                <span
                  aria-hidden
                  className={cn('h-px flex-1', lineDone ? 'bg-ink' : 'bg-ink/25')}
                />
              )}
            </span>
            {step.caption && (
              <span
                className={cn(
                  'mt-1.5 font-mono text-[9px] uppercase',
                  step.state === 'current' ? 'text-gold' : 'text-muted',
                )}
              >
                {step.caption}
              </span>
            )}
            {variant === 'labels-below' && (
              <span
                className={cn('mt-1 pr-2', step.state === 'upcoming' ? 'text-muted' : 'text-ink')}
              >
                {step.label}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
