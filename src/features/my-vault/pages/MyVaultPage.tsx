import { useState } from 'react'
import { Link } from 'react-router'
import { AccountTasks, useSession } from '@/features/account'
import { routes } from '@/shared/config'
import { capitalise, spellCount, withName } from '@/shared/lib/text'
import { buttonStyles, Eyebrow, Section } from '@/shared/ui'
import { HoldingsSummary } from '../components/HoldingsSummary'
import { HoldingsTable } from '../components/HoldingsTable'
import { KeepSellSendDrawer } from '../components/KeepSellSendDrawer'
import { OfferDrawer } from '../components/OfferDrawer'
import { TermsCard } from '../components/TermsCard'
import { holdings, payoutTerms, storageTerms } from '../data/holdings.mock'
import type { Holding } from '../types'

function greeting(date: Date): string {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

/** Every piece in the member's name, where it is, and what happens next. */
export function MyVaultPage() {
  const { user } = useSession()
  const [today] = useState(() => new Date())
  const [active, setActive] = useState<Holding>()
  const closeDrawer = () => setActive(undefined)
  const dateLabel = today.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <Section spacing="sm">
      <AccountTasks />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow tone="muted">My Vault · {dateLabel}</Eyebrow>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight md:text-5xl">
            {withName(greeting(today), user?.firstName)}.
          </h1>
          <p className="mt-2 font-serif text-lg text-ink/80">
            {capitalise(spellCount(holdings.length))} pieces in your name. Each one has a passport;
            this is its record.
          </p>
        </div>
        <Link
          to={routes.sell}
          className={buttonStyles({ variant: 'outline', size: 'sm', className: 'h-9' })}
        >
          Sell a piece
        </Link>
      </div>

      <div className="mt-8">
        <HoldingsSummary holdings={holdings} />
      </div>
      <div className="mt-8 overflow-x-auto">
        <HoldingsTable holdings={holdings} onAction={setActive} />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <TermsCard title="Storage" items={storageTerms.items} note={storageTerms.note} />
        <TermsCard title="Payouts" items={payoutTerms.items} note={payoutTerms.note} />
      </div>
      {active?.action.kind === 'choose' && (
        <KeepSellSendDrawer holding={active} onClose={closeDrawer} />
      )}
      {active?.action.kind === 'offer' && <OfferDrawer holding={active} onClose={closeDrawer} />}
    </Section>
  )
}
