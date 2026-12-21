import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import type { SellStatus, Submission } from '../api/sellApi'
import { bagFacts, bagTitle, frontPhoto } from '../lib/steps'
import { monoLabel } from './SellBagFrame'

/** Body text and text links of the sell flow, as the Figma sets them. */
export const bodyText = 'text-[16px] leading-relaxed text-ink/80 md:text-[15px]'
export const linkStyle =
  'inline-flex min-h-11 items-center text-[15px] text-ink underline underline-offset-4 hover:text-muted md:text-[14px]'

/** Her bag in a sand strip: its front photo, name and size, then material · year · condition. */
export function BagStrip({ submission, status }: { submission: Submission; status: SellStatus }) {
  const photo = frontPhoto(status)
  return (
    <div className="mt-7 flex items-center gap-3.5 rounded-[2px] bg-sand px-3 py-3 md:px-3">
      {photo ? (
        <img src={photo} alt="" className="size-12 shrink-0 object-cover md:size-10" />
      ) : (
        <span aria-hidden className="size-12 shrink-0 bg-paper md:size-10" />
      )}
      <span>
        <span className="block text-[15px] text-ink md:text-[14px]">
          {bagTitle(submission, status.identification?.typed_model)}
        </span>
        <span className="mt-0.5 block text-[13px] text-ink/70 md:text-[12px]">
          {bagFacts(submission)}
        </span>
      </span>
    </div>
  )
}

/** "● Strong match": a result in a gold outline, above the title (S10). */
export function StatusPill({ children }: { children: ReactNode }) {
  return (
    <p
      className={cn(
        monoLabel,
        'inline-flex items-center gap-2 rounded-full border border-gold px-3 py-1.5 text-gold-deep',
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-gold" />
      {children}
    </p>
  )
}

/** "What we found": the check's findings, in words, never a score. */
export function Findings({ items }: { items: readonly string[] }) {
  return (
    <section aria-label="What we found" className="mt-6 rounded-[2px] bg-sand px-5 py-5">
      <h2 className={cn(monoLabel, 'tracking-[0.08em] text-ink/80')}>What we found</h2>
      <ul className="mt-3 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[15px] text-ink md:text-[14px]">
            <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-gold" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export interface Stage {
  title: string
  note: string
  state: 'done' | 'now' | 'to-come'
}

/** The check's stages: done (ink), now (gold), to come (open ring). */
export function Stages({ stages }: { stages: readonly Stage[] }) {
  return (
    <ol className="mt-6">
      {stages.map((stage) => (
        <li
          key={stage.title}
          aria-current={stage.state === 'now' ? 'step' : undefined}
          className="grid grid-cols-[24px_minmax(0,1fr)] items-center border-b border-line py-3.5"
        >
          <span
            aria-hidden
            className={cn(
              'size-2 rounded-full',
              stage.state === 'done' && 'bg-ink',
              stage.state === 'now' && 'bg-gold',
              stage.state === 'to-come' && 'border border-ink/70',
            )}
          />
          <span>
            <span className="block text-[16px] text-ink md:text-[15px]">{stage.title}</span>
            <span className="mt-0.5 block text-[13px] text-ink/70 md:text-[12px]">
              {stage.note}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}

/** A square tick box with its words beside it; the whole row is the target (44 px). */
export function TickBox({
  children,
  className,
  ...props
}: Omit<ComponentPropsWithRef<'input'>, 'type'> & { children: ReactNode }) {
  return (
    <label
      className={cn(
        'flex min-h-11 cursor-pointer items-start gap-3 py-2.5 text-[15px] text-ink md:text-[14px]',
        className,
      )}
    >
      <input
        type="checkbox"
        className="mt-px size-5 shrink-0 cursor-pointer rounded-[2px] accent-espresso"
        {...props}
      />
      <span>{children}</span>
    </label>
  )
}

/** A round choice with its words beside it (S7 repairs). */
export function RoundChoice({
  children,
  ...props
}: Omit<ComponentPropsWithRef<'input'>, 'type'> & { children: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] text-ink md:text-[14px]">
      <input type="radio" className="size-5 shrink-0 cursor-pointer accent-espresso" {...props} />
      <span>{children}</span>
    </label>
  )
}

/** Form controls in the sell flow are 48 px tall with 15 px text on every screen (Figma S7). */
export const sellInput =
  'md:h-12 md:border-ink/60 md:px-4 md:text-[15px] disabled:cursor-not-allowed disabled:border-line disabled:bg-sand/60 disabled:text-ink/50 md:disabled:border-line'
