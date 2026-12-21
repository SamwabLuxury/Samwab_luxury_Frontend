import { useEffect, useState, type ReactNode } from 'react'
import { isApiError, useQuery } from '@/shared/api'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, Navigate, useNavigate, useSearchParams } from '@/shared/router'
import { Button } from '@/shared/ui'
import type { PayoutSetup, Submission } from '../api/sellApi'
import { CardOnFile } from '../components/CardOnFile'
import {
  Notice,
  SellBagFrame,
  StepHeading,
  chapterLabel,
  monoLabel,
} from '../components/SellBagFrame'
import { linkStyle } from '../components/SellParts'
import { payoutService } from '../model/service'
import { useAcceptedDraft } from '../model/useAcceptedDraft'

/** While Stripe checks her bank, the page asks again this often. */
export const PAYOUT_POLL_MS = 5_000

/**
 * S13 "Set up payouts to list it." (chapter VI, E58): where we send her money (a Stripe payout
 * account; her bank details go to Stripe only) and a card for the failed-sale fee. Between how
 * it's authenticated (S12) and the agreement (S14); her price travels in the address.
 */
export function PayoutsPage() {
  const found = useAcceptedDraft(5)
  const [search] = useSearchParams()
  if (!found.submission) return found.page
  const ask = Number(search.get('ask'))
  const floorText = search.get('floor')
  const floor = floorText === null ? null : Number(floorText)
  if (!Number.isInteger(ask) || ask < 100 || (floor !== null && !Number.isInteger(floor))) {
    return <Navigate to={paths.sellBagPrice(found.submission.id)} replace />
  }
  return (
    <Payouts
      submission={found.submission}
      ask={ask}
      floor={floor}
      offers={search.get('offers') !== 'no'}
      expired={search.get('payouts') === 'again'}
    />
  )
}

interface Props {
  submission: Submission
  ask: number
  floor: number | null
  /** "Let buyers make offers" from S11 (E62). */
  offers: boolean
  /** She came back from an expired Stripe link. */
  expired: boolean
}

function Payouts({ submission, ask, floor, offers, expired }: Props) {
  const navigate = useNavigate()
  const here = paths.sellBagPayouts(submission.id, ask, floor, offers)
  const query = useQuery('sell-payouts', (signal) => payoutService.get(signal))
  const setup: PayoutSetup | null = query.data ?? null
  const loadFailed = query.status === 'error'
  const load = query.retry
  const [opening, setOpening] = useState(false)
  const [addingCard, setAddingCard] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  // Stripe checks her bank after she sends it: look again until it's done.
  const checking = setup?.payout_account.state === 'checking'
  useEffect(() => {
    if (!checking) return undefined
    const timer = window.setInterval(load, PAYOUT_POLL_MS)
    return () => window.clearInterval(timer)
  }, [checking, load])

  async function openStripe() {
    setOpening(true)
    setProblem(null)
    try {
      const url = await payoutService.accountLink(here)
      // Stripe's page is on its own site; the placeholder comes straight back here.
      if (url.startsWith('/')) {
        navigate(url, { replace: true })
        setOpening(false)
        load()
      } else {
        window.location.assign(url)
      }
    } catch (error) {
      setOpening(false)
      setProblem(
        isApiError(error)
          ? error.message
          : 'We couldn’t reach Stripe. Check your connection and try again.',
      )
    }
  }

  async function cardSaved(setupIntentId: string) {
    await payoutService.cardDone(setupIntentId)
    setAddingCard(false)
    load()
  }

  const toAgreement = paths.sellBagAgreement(submission.id, ask, floor, offers)
  const ready = setup?.ready_to_list ?? false
  const canContinue = setup !== null && (ready || !setup.required_to_list)
  const account = setup?.payout_account
  const card = setup?.card

  return (
    <SellBagFrame
      chapter={5}
      actions={
        <>
          <Button
            className="h-12 flex-1 px-6 lg:flex-none"
            disabled={!canContinue}
            onClick={() => navigate(toAgreement)}
          >
            Continue to the agreement
          </Button>
          <Link
            to={paths.sellBagAuthenticate(submission.id, ask, floor, offers)}
            className={linkStyle}
          >
            Back
          </Link>
        </>
      }
    >
      <StepHeading
        label={chapterLabel(5)}
        title="Set up payouts to list it."
        intro="We need to know where to send your money before the bag goes live. Your earlier steps are saved."
      />

      {expired && account?.state !== 'set_up' && (
        <div className="mt-6">
          <Notice>Stripe’s page timed out before you finished. Open it again to carry on.</Notice>
        </div>
      )}
      {loadFailed && !setup && (
        <div className="mt-6">
          <Notice tone="problem">
            We couldn’t load your payout setup.{' '}
            <button type="button" className="underline underline-offset-4" onClick={() => load()}>
              Try again
            </button>
          </Notice>
        </div>
      )}

      <ul className="mt-7 border-y border-line" aria-busy={setup === null}>
        <Row
          title="Payout account"
          detail={
            !account || account.state === 'not_set_up'
              ? 'Where we send what you receive. Set up with Stripe, about 5 minutes.'
              : account.state === 'action_needed'
                ? 'Stripe needs a little more from you before it can pay you.'
                : [
                    account.bank_last4 ? `Bank account ···· ${account.bank_last4}` : 'Bank account',
                    account.state === 'set_up' && account.currency
                      ? `Paid in ${account.currency}`
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')
          }
          state={
            !account
              ? null
              : account.state === 'set_up'
                ? { label: 'Set up', tone: 'done' }
                : account.state === 'checking'
                  ? { label: 'Checking', tone: 'busy' }
                  : account.state === 'action_needed'
                    ? { label: 'Action needed', tone: 'busy' }
                    : { label: 'Not set up', tone: 'todo' }
          }
        >
          {account && (account.state === 'not_set_up' || account.state === 'action_needed') && (
            <Button
              variant="outline"
              className="mt-4 h-11 px-5"
              disabled={opening}
              onClick={() => void openStripe()}
            >
              {opening
                ? 'Opening Stripe…'
                : account.started
                  ? 'Continue on Stripe'
                  : 'Set up with Stripe'}
            </Button>
          )}
          {checking && (
            <p className="mt-2 text-[14px] text-ink/80 md:text-[13px]">
              Stripe is checking your bank account. This usually takes a minute or two.
            </p>
          )}
        </Row>
        <Row
          title="Card on file"
          detail={
            card?.state === 'saved'
              ? `${card.brand} ···· ${card.last4} · for the failed-sale fee only`
              : 'For the failed-sale fee only. Never charged otherwise.'
          }
          state={
            !card
              ? null
              : card.state === 'saved'
                ? { label: 'Saved', tone: 'done' }
                : { label: 'Not set up', tone: 'todo' }
          }
        >
          {card &&
            (addingCard ? (
              <CardOnFile
                returnUrl={`${window.location.origin}${here}`}
                onSaved={cardSaved}
                onCancel={() => setAddingCard(false)}
              />
            ) : (
              <Button
                variant="outline"
                className="mt-4 h-11 px-5"
                onClick={() => setAddingCard(true)}
              >
                {card.state === 'saved' ? 'Use another card' : 'Add a card'}
              </Button>
            ))}
        </Row>
      </ul>

      {problem && (
        <p role="alert" className="mt-5 text-[14px] text-danger">
          {problem}
        </p>
      )}
      <p className="mt-5 text-[14px] text-ink/80 md:text-[13px]">
        Your bank details go straight to Stripe. Samwab never sees or stores them.
      </p>
      {setup && !ready && !setup.required_to_list && (
        <p className="mt-2 text-[14px] text-ink/80 md:text-[13px]">
          You can list it now and finish this before your first payout.
        </p>
      )}
    </SellBagFrame>
  )
}

interface RowState {
  label: string
  /** todo: not started; busy: Stripe is on it or wants more; done: finished. */
  tone: 'todo' | 'busy' | 'done'
}

function Row({
  title,
  detail,
  state,
  children,
}: {
  title: string
  detail: string
  state: RowState | null
  children?: ReactNode
}) {
  return (
    <li className="border-t border-line py-5 first:border-t-0">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-[22px] leading-tight text-ink">{title}</h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80 md:text-[14px]">{detail}</p>
        </div>
        {state && (
          <p
            className={cn(
              monoLabel,
              'shrink-0 rounded-full border px-3 py-1 whitespace-nowrap',
              state.tone === 'todo' && 'border-line text-ink/70',
              state.tone === 'busy' && 'border-gold text-gold-deep',
              state.tone === 'done' && 'border-ink bg-ink text-cream',
            )}
          >
            {state.label}
          </p>
        )}
      </div>
      <div aria-live="polite">{children}</div>
    </li>
  )
}
