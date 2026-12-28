import { useState } from 'react'
import { Link } from '@/shared/router'
import { AccountTasks, useSession } from '@/features/account'
import { BagsInProgress } from '@/features/sell-flow'
import { routes } from '@/shared/config'
import { capitalise, spellCount, withName } from '@/shared/lib/text'
import { buttonStyles, Eyebrow, Section } from '@/shared/ui'
import { PiecesSummary } from '../components/PiecesSummary'
import { PiecesTable } from '../components/PiecesTable'
import { useMyPieces } from '../model/myPieces'

function greeting(date: Date): string {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

/** Every piece in the member's name (GET /api/v1/me/pieces/), where it is, and what's next. */
export function MyVaultPage() {
  const { user } = useSession()
  const { pieces, status, retry } = useMyPieces()
  const [today] = useState(() => new Date())
  const dateLabel = today.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const count = pieces.length
  const intro =
    status === 'loading'
      ? 'Loading your pieces…'
      : count === 0
        ? 'Nothing in your name yet. Pieces you buy appear here once they’re paid.'
        : `${capitalise(spellCount(count))} ${count === 1 ? 'piece' : 'pieces'} in your name. Each one has a passport; this is its record.`

  return (
    <Section spacing="sm">
      <AccountTasks />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow tone="muted">My Vault · {dateLabel}</Eyebrow>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight md:text-5xl">
            {withName(greeting(today), user?.firstName)}.
          </h1>
          <p className="mt-2 font-serif text-lg text-ink/80" role="status">
            {intro}
          </p>
        </div>
        <div className="flex items-center gap-5">
          {/* F35: on phones the account menu isn't shown, so the offers page is reached here. */}
          <Link to={routes.messages} className="text-[12px] text-ink underline underline-offset-4">
            Offers and messages
          </Link>
          <Link
            to={routes.sell}
            className={buttonStyles({ variant: 'outline', size: 'sm', className: 'h-9' })}
          >
            Sell a piece
          </Link>
        </div>
      </div>

      {/* F43: bags she is selling show here too (the ML engineer looked in My Vault, 27 Dec). */}
      <BagsInProgress
        id="selling"
        title="Bags you’re selling"
        footer={
          <Link
            to={routes.sell}
            className="mt-3 inline-flex min-h-11 items-center text-[14px] text-ink underline underline-offset-4 hover:text-muted"
          >
            Open your selling desk
          </Link>
        }
      />

      {status === 'error' && (
        <div className="mt-8 rounded-[3px] border border-line p-5 text-xs text-ink">
          We couldn’t load your pieces.{' '}
          <button type="button" onClick={retry} className="underline underline-offset-2">
            Try again
          </button>
        </div>
      )}

      {status === 'ready' && count === 0 && (
        <div className="mt-8 rounded-[3px] border border-line p-8 text-center">
          <p className="font-serif text-2xl text-ink">Your vault is empty.</p>
          <Link to={routes.shop} className={buttonStyles({ size: 'sm', className: 'mt-5' })}>
            Shop the vault
          </Link>
        </div>
      )}

      {count > 0 && (
        <>
          <div className="mt-8">
            <PiecesSummary pieces={pieces} />
          </div>
          <div className="mt-8 overflow-x-auto">
            <PiecesTable pieces={pieces} />
          </div>
        </>
      )}
    </Section>
  )
}
