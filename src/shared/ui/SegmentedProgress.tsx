import { cn } from '@/shared/lib/cn'
import type { ProgressStep } from './ProgressTrack'

const bar: Record<ProgressStep['state'], string> = {
  done: 'bg-espresso',
  current: 'bg-gold',
  upcoming: 'bg-sand',
}

/** Labelled bars for a short process: "Paid · Packed · Ready to collect · Collected". */
export function SegmentedProgress({
  steps,
  className,
}: {
  steps: readonly ProgressStep[]
  className?: string
}) {
  return (
    <ol
      className={cn('grid gap-1.5', className)}
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step) => (
        <li
          key={step.id}
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="text-[10px]"
        >
          <span
            className={cn('block truncate', step.state === 'upcoming' ? 'text-muted' : 'text-ink')}
          >
            {step.label}
          </span>
          <span aria-hidden className={cn('mt-1.5 block h-1 rounded-full', bar[step.state])} />
          {step.caption && (
            <span
              className={cn('mt-1.5 block', step.state === 'current' ? 'text-gold' : 'text-muted')}
            >
              {step.caption}
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}
