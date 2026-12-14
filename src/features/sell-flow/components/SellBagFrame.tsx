import { useEffect, type ReactNode } from 'react'
import { useSession } from '@/features/account'
import { cn } from '@/shared/lib/cn'

/** The six chapters of selling a bag (Figma 14 · Sell · Phase 2, the chapter rail). */
export const CHAPTERS = ['Your bag', 'Photos', 'Details', 'Check', 'Price', 'List it'] as const
export type ChapterIndex = 0 | 1 | 2 | 3 | 4 | 5

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const

/** "II · Photos", the label over each step. */
export function chapterLabel(chapter: ChapterIndex, extra?: string): string {
  return [`${ROMAN[chapter]} · ${CHAPTERS[chapter]}`, extra].filter(Boolean).join(' · ')
}

/** The small mono label used for chapters and counts in the sell flow. */
export const monoLabel = 'font-mono text-[12px] tracking-[0.12em] uppercase md:text-[11px]'

interface SellBagFrameProps {
  /** The chapter this page belongs to; the earlier ones show as done. */
  chapter: ChapterIndex
  /** The page's buttons: under the content on computers, in a bar at the bottom on phones. */
  actions?: ReactNode
  /** Narrower pages (one photo, a form) use 720 px; the guide and checklist 824 px. */
  wide?: boolean
  /** The bag is listed: every chapter is done (S15). */
  complete?: boolean
  children: ReactNode
}

/**
 * Selling a bag: the chapter rail on the left (computers) or the step strip on top (phones),
 * then the page itself. Sits inside the selling desk's own header.
 */
export function SellBagFrame({
  chapter,
  actions,
  wide = false,
  complete = false,
  children,
}: SellBagFrameProps) {
  const { user, setMode } = useSession()
  // Selling a bag is the member's selling mode (her name chip says "Selling").
  useEffect(() => {
    if (user?.roles.selling.enabled && user.mode !== 'Selling') setMode('Selling')
  }, [user, setMode])

  return (
    <div className="lg:grid lg:min-h-[calc(100vh-112px)] lg:grid-cols-[minmax(320px,440px)_minmax(0,1fr)]">
      <ChapterRail chapter={chapter} complete={complete} />
      <StepStrip chapter={chapter} complete={complete} />
      <div className="px-4 pt-6 pb-32 sm:px-6 lg:px-20 lg:pt-14 lg:pb-20">
        <div className={cn(wide ? 'max-w-[824px]' : 'max-w-[720px]')}>
          {children}
          {actions && (
            <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-line bg-cream px-4 py-3.5 sm:px-6 lg:static lg:mt-8 lg:border-0 lg:bg-transparent lg:p-0">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ChapterRail({ chapter, complete }: { chapter: ChapterIndex; complete: boolean }) {
  return (
    <aside aria-label="Selling a bag" className="hidden bg-sand lg:block">
      <div className="ml-auto max-w-[440px] px-10 pt-14 pb-12 xl:pr-12 xl:pl-[120px]">
        <p className={cn(monoLabel, 'text-gold-deep')}>Sell a bag</p>
        <h2 className="mt-6 font-serif text-[32px] leading-[1.15] font-normal text-ink">
          About fifteen minutes.
        </h2>
        <p className="mt-5 text-[13px] leading-relaxed text-muted">
          Have the bag, anything that came with it, and some daylight. Stop any time; we keep your
          draft.
        </p>
        <ol className="mt-6 border-t border-ink/10">
          {CHAPTERS.map((name, index) => {
            const now = index === chapter && !complete
            const state = complete || index < chapter ? 'Done' : now ? 'Now' : 'To come'
            return (
              <li
                key={name}
                aria-current={now ? 'step' : undefined}
                className="grid grid-cols-[48px_minmax(0,1fr)] items-center border-b border-ink/10 py-3.5"
              >
                <span className="font-serif text-[26px] leading-none text-gold">
                  {ROMAN[index]}
                </span>
                <span>
                  <span className={cn('block text-[15px]', now ? 'text-ink' : 'text-ink/80')}>
                    {name}
                  </span>
                  <span
                    className={cn(
                      monoLabel,
                      'mt-1 block tracking-normal normal-case',
                      now ? 'text-gold-deep' : 'text-muted',
                    )}
                  >
                    {state}
                  </span>
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </aside>
  )
}

function StepStrip({ chapter, complete }: { chapter: ChapterIndex; complete: boolean }) {
  return (
    <div className="border-b border-line px-4 pt-4 pb-3.5 sm:px-6 lg:hidden">
      <p className={cn(monoLabel, 'flex justify-between text-gold-deep')}>
        <span>{complete ? 'Listed' : chapterLabel(chapter)}</span>
        <span className="text-muted">
          {complete ? 'Done' : `${chapter + 1} of ${CHAPTERS.length}`}
        </span>
      </p>
      <div aria-hidden className="mt-2.5 grid grid-cols-6 gap-1">
        {CHAPTERS.map((name, index) => (
          <span key={name} className={cn('h-[3px]', index <= chapter ? 'bg-gold' : 'bg-line')} />
        ))}
      </div>
    </div>
  )
}

/** The "I · Your bag" label and the serif title every step opens with. */
export function StepHeading({
  label,
  title,
  intro,
  back,
  badge,
}: {
  label: string
  title: string
  intro?: ReactNode
  /** A result above the title, such as "Strong match" (S10). */
  badge?: ReactNode
  /** A way back up, such as "All photos" from one photo. */
  back?: ReactNode
}) {
  return (
    <header>
      <p
        className={cn(
          monoLabel,
          'flex flex-wrap items-baseline justify-between gap-x-4 text-gold-deep',
        )}
      >
        <span>{label}</span>
        {back}
      </p>
      {badge && <div className="mt-5">{badge}</div>}
      <h1 className="mt-4 font-serif text-[34px] leading-[1.1] font-normal tracking-tight text-ink md:mt-5 md:text-[52px]">
        {title}
      </h1>
      {intro && (
        <p className="mt-4 text-[16px] leading-relaxed text-ink/80 md:mt-6 md:text-[17px]">
          {intro}
        </p>
      )}
    </header>
  )
}

/** A notice in the flow: attention (gold) or problem (danger). */
export function Notice({
  tone = 'attention',
  title,
  children,
}: {
  tone?: 'attention' | 'problem' | 'good'
  title?: string
  children: ReactNode
}) {
  return (
    <div
      role={tone === 'problem' ? 'alert' : 'status'}
      className={cn(
        'border-l-2 px-4 py-3 text-[15px] leading-relaxed md:text-[14px]',
        tone === 'problem' && 'border-danger bg-danger/5 text-ink',
        tone === 'attention' && 'border-gold bg-gold/10 text-ink',
        tone === 'good' && 'border-ink/60 bg-sand text-ink',
      )}
    >
      {title && <p className="font-medium">{title}</p>}
      <div className={cn(title && 'mt-0.5 text-ink/80')}>{children}</div>
    </div>
  )
}
