import type { ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from '@/shared/router'
import { useSession } from '@/features/account'
import { cn } from '@/shared/lib/cn'
import { Eyebrow } from '@/shared/ui'
import { SELL_STEPS, type SellStepId } from '../data/sell.data'
import {
  initialDraft,
  SellDraftContext,
  type SellDraft,
  type SellDraftContextValue,
} from '../model/draft'

/** Send-a-piece-in flow: the draft, the step rail on the left, the current step on the right. */
export function SellFlowLayout({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<SellDraft>(initialDraft)
  const { user, setMode } = useSession()
  const { pathname } = useLocation()
  const current = SELL_STEPS.find((step) => pathname.endsWith(`/${step.id}`))?.id

  // The selling desk is the member's selling mode.
  useEffect(() => {
    if (user?.roles.selling.enabled && user.mode !== 'Selling') setMode('Selling')
  }, [user, setMode])

  const update = useCallback<SellDraftContextValue['update']>(
    (key, value) => setDraft((previous) => ({ ...previous, [key]: value })),
    [],
  )
  const complete = useCallback((step: SellStepId) => {
    setDraft((previous) =>
      previous.completed.includes(step)
        ? previous
        : { ...previous, completed: [...previous.completed, step] },
    )
  }, [])
  const value = useMemo(() => ({ draft, update, complete }), [draft, update, complete])

  return (
    <SellDraftContext value={value}>
      <div className={cn('grid min-h-[calc(100vh-112px)]', current && 'lg:grid-cols-[300px_1fr]')}>
        <aside className={cn('bg-sand px-6 py-10 md:px-10', !current && 'hidden')}>
          <Eyebrow tone="ink">Send a piece in</Eyebrow>
          <h2 className="mt-4 font-serif text-3xl font-normal">About ten minutes.</h2>
          <p className="mt-3 text-[11px] text-muted">
            Have the piece, its box and papers, and some daylight. Stop any time; we keep the draft.
          </p>
          <ol className="mt-8 border-l border-ink/15">
            {SELL_STEPS.map((step) => {
              const done = draft.completed.includes(step.id)
              const isCurrent = step.id === current
              return (
                <li
                  key={step.id}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'relative grid grid-cols-[28px_1fr] py-2.5 pl-4',
                    isCurrent && '-ml-px border-l-2 border-gold',
                  )}
                >
                  <span className="font-serif text-lg text-muted">{step.numeral}</span>
                  <span>
                    <span className="block text-xs text-ink">{step.title}</span>
                    <span className={cn('block text-[10px]', done ? 'text-gold' : 'text-muted')}>
                      {isCurrent ? 'Now' : done ? 'Done' : 'To come'}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
        </aside>
        <div className="px-6 py-10 md:px-12">
          <div className="max-w-2xl">{children}</div>
        </div>
      </div>
    </SellDraftContext>
  )
}
