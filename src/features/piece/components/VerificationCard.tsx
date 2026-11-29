import { Eyebrow } from '@/shared/ui'
import type { VerificationStep } from '../types'

/** For partner-held pieces: how the piece is checked once it is bought. */
export function VerificationCard({ steps }: { steps: readonly VerificationStep[] }) {
  return (
    <article className="rounded-[3px] border border-line bg-white p-5">
      <Eyebrow>Checked on arrival</Eyebrow>
      <h3 className="mt-1 font-serif text-xl">How we verify it, before it ships</h3>
      <ol className="mt-4 space-y-3">
        {steps.map((step, index) => (
          <li key={step.id} className="flex gap-3 text-[11px]">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-gold-soft font-mono text-[9px] text-gold">
              {index + 1}
            </span>
            <span>
              <span className="block text-ink">{step.title}</span>
              <span className="block text-muted">{step.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </article>
  )
}
