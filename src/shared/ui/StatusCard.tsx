import { cn } from '@/shared/lib/cn'
import { Media } from './Media'
import type { MediaAsset } from './mediaAsset'
import type { ProgressStep } from './ProgressTrack'
import { SegmentedProgress } from './SegmentedProgress'

export interface StatusFact {
  label: string
  value: string
  /** Highlight in gold, e.g. the current status. */
  accent?: boolean
}

interface StatusCardProps {
  image: MediaAsset
  title: string
  subtitle?: string
  facts: readonly StatusFact[]
  steps: readonly ProgressStep[]
  className?: string
}

/** A piece and where it is: three facts and a progress bar. Orders, returns, claims. */
export function StatusCard({ image, title, subtitle, facts, steps, className }: StatusCardProps) {
  return (
    <article className={cn('rounded-[3px] border border-line bg-white p-5', className)}>
      <div className="flex items-center gap-4">
        <Media asset={image} className="aspect-square w-14 shrink-0" />
        <div>
          <h2 className="font-serif text-xl">{title}</h2>
          {subtitle && <p className="font-mono text-[9px] text-muted">{subtitle}</p>}
        </div>
      </div>
      <dl
        className="mt-4 grid divide-x divide-line border-y border-line text-[11px]"
        style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
      >
        {facts.map((fact) => (
          <div key={fact.label} className="px-3 py-2.5 first:pl-0">
            <dt className="text-[10px] text-muted">{fact.label}</dt>
            <dd className={cn('mt-0.5', fact.accent ? 'text-gold' : 'text-ink')}>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <SegmentedProgress steps={steps} className="mt-4" />
    </article>
  )
}
