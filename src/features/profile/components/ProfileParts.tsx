import type { ReactNode } from 'react'
import { Link } from '@/shared/router'
import { cn } from '@/shared/lib/cn'

/** "My Vault / Profile / Edit": the last step is where she is. */
export function Breadcrumbs({ trail }: { trail: readonly { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[15px] text-muted md:text-[11px]">
      <ol className="flex flex-wrap items-center gap-2">
        {trail.map((step, index) => (
          <li key={step.label} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden>/</span>}
            {step.to ? (
              <Link
                to={step.to}
                className="inline-flex min-h-11 items-center hover:text-ink md:min-h-0"
              >
                {step.label}
              </Link>
            ) : (
              <span aria-current="page">{step.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** A bordered card of the profile screens, with its title and an optional link beside it. */
export function Panel({
  title,
  intro,
  aside,
  children,
  className,
  id,
}: {
  title: string
  intro?: ReactNode
  aside?: ReactNode
  children?: ReactNode
  className?: string
  id?: string
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className={cn('rounded-[6px] border border-line-gold bg-cream p-5 md:p-5', className)}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] leading-snug font-medium text-ink md:text-base">{title}</h2>
          {intro && <p className="mt-1 text-[15px] text-muted md:text-[11px]">{intro}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** The small underlined link beside a panel's title ("Edit", "Manage"). */
export function PanelLink({
  to,
  children,
  label,
}: {
  to: string
  children: ReactNode
  label?: string
}) {
  return (
    <Link
      to={to}
      {...(label ? { 'aria-label': label } : {})}
      className="-my-3 inline-flex min-h-11 shrink-0 items-center text-[15px] text-ink underline underline-offset-4 md:text-[11px]"
    >
      {children}
    </Link>
  )
}

/** Her initials in the gold double ring (Figma 06). */
export function InitialsSeal({ initials, size = 'lg' }: { initials: string; size?: 'md' | 'lg' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-gold bg-cream font-serif text-ink outline outline-offset-[-6px] outline-gold/70',
        size === 'lg'
          ? 'size-[104px] text-[40px] md:size-[72px] md:text-[26px]'
          : 'size-[72px] text-[30px]',
      )}
    >
      {initials}
    </span>
  )
}

/** A rounded label: "United States · USD", "✓ Email verified", "Buying". */
export function Tag({
  children,
  tone = 'light',
}: {
  children: ReactNode
  tone?: 'light' | 'sand'
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-line-gold px-3.5 py-1 text-[15px] text-ink md:px-2.5 md:py-0.5 md:text-[10px]',
        tone === 'light' ? 'bg-cream' : 'bg-sand',
      )}
    >
      {children}
    </span>
  )
}

/** A label above its value, as in "About you". */
export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-line-gold py-4 md:py-3">
      <dt className="text-[13px] tracking-[0.14em] text-muted uppercase md:text-[9px]">{label}</dt>
      <dd className="mt-1 text-[17px] text-ink md:text-xs">{children}</dd>
    </div>
  )
}
