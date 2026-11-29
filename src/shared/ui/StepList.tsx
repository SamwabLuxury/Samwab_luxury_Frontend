import { cn } from '@/shared/lib/cn'
import type { ProgressStep } from './ProgressTrack'

const dot: Record<ProgressStep['state'], string> = {
  done: 'border-ink bg-ink',
  current: 'border-gold bg-gold',
  upcoming: 'border-ink/40 bg-transparent',
}

/** Vertical milestones joined by a line: onboarding rails and "what happens next" lists. */
export function StepList({
  steps,
  className,
}: {
  steps: readonly ProgressStep[]
  className?: string
}) {
  return (
    <ol className={cn('relative', className)}>
      {steps.map((step, index) => (
        <li
          key={step.id}
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="relative grid grid-cols-[18px_1fr] gap-2 pb-4 last:pb-0"
        >
          {index < steps.length - 1 && (
            <span aria-hidden className="absolute top-3 left-[5px] h-full w-px bg-ink/25" />
          )}
          <span
            aria-hidden
            className={cn('relative mt-1 size-2.5 rounded-full border', dot[step.state])}
          />
          <span>
            <span
              className={cn('block text-xs', step.state === 'upcoming' ? 'text-muted' : 'text-ink')}
            >
              {step.label}
            </span>
            {step.caption && (
              <span
                className={cn(
                  'block text-[10px]',
                  step.state === 'current' ? 'text-gold' : 'text-muted',
                )}
              >
                {step.caption}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  )
}
