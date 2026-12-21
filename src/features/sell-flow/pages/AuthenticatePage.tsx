import { useState } from 'react'
import { isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, useNavigate, useSearchParams } from '@/shared/router'
import { Button, buttonStyles } from '@/shared/ui'
import type { Authentication, AuthenticationRoute, SellStatus, Submission } from '../api/sellApi'
import {
  Notice,
  SellBagFrame,
  StepHeading,
  chapterLabel,
  monoLabel,
} from '../components/SellBagFrame'
import { StatusPill, linkStyle } from '../components/SellParts'
import { sellService } from '../model/service'
import { useAcceptedDraft } from '../model/useAcceptedDraft'

/** The two ways, in the Figma's words (S12, 17 Dec: "List now" became "before it ships"). */
const FIRST_ROWS: [string, string][] = [
  ['Badge buyers see', 'Authenticated by LegitApp'],
  ['When it’s checked', 'From your photos, before it goes live'],
  ['Buyer waits after paying', 'No, it ships straight away'],
  ['You’re paid', 'After the return window: sooner'],
  ['If it doesn’t pass', 'Never listed, no buyer involved'],
]
const LATER_ROWS: [string, string][] = [
  ['Badge buyers see', 'Authenticated before it ships'],
  ['When it’s checked', 'After it sells, before it ships'],
  ['Buyer waits after paying', 'Until it passes, then it ships'],
  ['You’re paid', 'After the verdict and the return window'],
  ['If it doesn’t pass', 'The buyer is refunded in full'],
]

/**
 * S12 "How should it be authenticated?" (chapter VI, E55): LegitApp checks every bag we sell;
 * she chooses when. Authenticate first is required for the most copied designs (S10.5),
 * offered for some and not yet available for others. Once chosen, LegitApp's progress shows
 * here; the bag can be listed when it passes.
 */
export function AuthenticatePage() {
  const found = useAcceptedDraft(5)
  const [search] = useSearchParams()
  if (!found.submission) return found.page
  const ask = Number(search.get('ask'))
  const floorText = search.get('floor')
  const floor = floorText === null ? null : Number(floorText)
  return (
    <Authenticate
      submission={found.submission}
      status={found.status}
      ask={Number.isInteger(ask) && ask >= 100 ? ask : null}
      floor={floor !== null && Number.isInteger(floor) ? floor : null}
      offers={search.get('offers') !== 'no'}
    />
  )
}

interface Props {
  submission: Submission
  status: SellStatus
  /** Her price from S11, in cents, when she came from there. */
  ask: number | null
  floor: number | null
  /** "Let buyers make offers" from S11 (E62). */
  offers: boolean
}

/** A server before E55 sends no authentication: then only "before it ships" exists. */
const BEFORE_E55: Authentication = {
  required: false,
  why: null,
  offered: false,
  route: '',
  first_check: null,
}

function Authenticate({ submission, status, ask, floor, offers }: Props) {
  const navigate = useNavigate()
  const [fresh, setFresh] = useState<SellStatus | null>(null)
  const current = fresh ?? status
  const auth = current.authentication ?? BEFORE_E55
  const [choice, setChoice] = useState<AuthenticationRoute | ''>(
    auth.route || (auth.required ? 'authenticate_first' : ''),
  )
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const check = auth.first_check
  const sent = auth.route === 'authenticate_first' && check !== null
  const passed = check?.status === 'passed'
  const toAgreement = () =>
    navigate(
      ask === null
        ? paths.sellBagPrice(submission.id)
        : paths.sellBagPayouts(submission.id, ask, floor, offers), // F24: S13 before the agreement
    )

  async function confirm() {
    if (!choice) return
    if (choice === auth.route) return toAgreement()
    setBusy(true)
    setProblem(null)
    try {
      const next = await sellService.authenticate(submission.id, choice)
      setFresh(next)
      if (choice === 'before_shipping') toAgreement()
    } catch (error) {
      setProblem(
        isApiError(error)
          ? error.message
          : 'We couldn’t save your choice. Check your connection and try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <SellBagFrame
        chapter={5}
        actions={
          passed ? (
            <>
              <Button className="h-12 flex-1 px-6 lg:flex-none" onClick={toAgreement}>
                {ask === null ? 'Set your price and list it' : 'Continue'}
              </Button>
              <Link to={routes.sell} className={linkStyle}>
                Save for later
              </Link>
            </>
          ) : (
            <Link
              to={routes.sell}
              className={buttonStyles({ className: 'h-12 flex-1 px-6 lg:flex-none' })}
            >
              Back to your desk
            </Link>
          )
        }
      >
        <StepHeading
          badge={<StatusPill>{passed ? 'Authenticated by LegitApp' : 'With LegitApp'}</StatusPill>}
          label={chapterLabel(5)}
          title={passed ? 'It passed. You can list it.' : 'LegitApp is checking your bag.'}
          intro={
            passed
              ? 'Your listing will show “Authenticated by LegitApp”, so buyers see it before they buy.'
              : 'Nothing is listed until it passes. We’ll email you as soon as we hear from LegitApp.'
          }
        />
        <div className="mt-6" aria-live="polite">
          <Notice
            tone={passed ? 'good' : 'attention'}
            title={passed ? 'Authenticated' : 'In progress'}
          >
            <p>{check.message}</p>
            {check.reference && (
              <p className="mt-1">
                LegitApp case <span className="font-mono">{check.reference}</span>
              </p>
            )}
          </Notice>
        </div>
      </SellBagFrame>
    )
  }

  return (
    <SellBagFrame
      chapter={5}
      actions={
        <>
          <Button
            className="h-12 flex-1 px-6 lg:flex-none"
            onClick={() => void confirm()}
            disabled={!choice || busy}
          >
            {choice === 'authenticate_first' ? 'Send it to LegitApp' : 'Continue'}
          </Button>
          <Link
            to={
              ask === null ? paths.sellBagCheck(submission.id) : paths.sellBagPrice(submission.id)
            }
            className={linkStyle}
          >
            Back
          </Link>
        </>
      }
    >
      <StepHeading
        label={chapterLabel(5)}
        title="How should it be authenticated?"
        intro="LegitApp, an independent authenticator, checks every bag we sell. You choose when."
      />
      {auth.required && (
        <div className="mt-6">
          <Notice title="This bag needs to be authenticated by LegitApp before we can list it.">
            {auth.why && <p>{auth.why}</p>}
          </Notice>
        </div>
      )}
      {problem && (
        <p role="alert" className="mt-5 text-[14px] text-danger">
          {problem}
        </p>
      )}
      <fieldset className="mt-7">
        <legend className="sr-only">When it’s authenticated</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <Way
            value="authenticate_first"
            choice={choice}
            onChoose={setChoice}
            disabled={!auth.offered}
            kicker="Recommended · faster to sell"
            title="Authenticate first"
            summary={
              auth.offered
                ? 'Buyers see “Authenticated by LegitApp” before they buy, so it sells faster.'
                : 'Not available for this model yet. You can list it now; it’s authenticated before it ships.'
            }
            rows={FIRST_ROWS}
          />
          <Way
            value="before_shipping"
            choice={choice}
            onChoose={setChoice}
            disabled={auth.required}
            kicker="List it today"
            title="Authenticated before it ships"
            summary={
              auth.required
                ? 'Not for this bag: it needs to be authenticated first.'
                : 'It goes live today. After it sells, LegitApp authenticates it before it ships.'
            }
            rows={LATER_ROWS}
          />
        </div>
      </fieldset>
      <p className="mt-5 text-[14px] text-ink/80 md:text-[13px]">
        Either way, every bag is authenticated by LegitApp before a buyer receives it.
      </p>
    </SellBagFrame>
  )
}

function Way({
  value,
  choice,
  onChoose,
  disabled,
  kicker,
  title,
  summary,
  rows,
}: {
  value: AuthenticationRoute
  choice: AuthenticationRoute | ''
  onChoose: (value: AuthenticationRoute) => void
  disabled: boolean
  kicker: string
  title: string
  summary: string
  rows: [string, string][]
}) {
  const id = `way-${value}`
  const chosen = choice === value
  return (
    <label
      className={cn(
        'flex flex-col rounded-[3px] border p-5 md:p-6',
        disabled
          ? 'cursor-not-allowed border-line'
          : cn(
              'cursor-pointer bg-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
              chosen ? 'border-ink' : 'border-line hover:border-ink/50',
            ),
      )}
    >
      <span className="flex items-center justify-between">
        <span
          className={cn(monoLabel, 'tracking-[0.08em]', disabled ? 'text-muted' : 'text-ink/80')}
        >
          {kicker}
        </span>
        <input
          type="radio"
          name="authentication"
          value={value}
          checked={chosen}
          disabled={disabled}
          onChange={() => onChoose(value)}
          className="size-5 accent-espresso"
          aria-describedby={`${id}-summary`}
        />
      </span>
      <span
        className={cn(
          'mt-3 font-serif text-[26px] leading-tight',
          disabled ? 'text-muted' : 'text-ink',
        )}
      >
        {title}
      </span>
      <span
        id={`${id}-summary`}
        className={cn('mt-3 text-[14px] leading-relaxed', disabled ? 'text-muted' : 'text-ink/80')}
      >
        {summary}
      </span>
      {!disabled && (
        <dl className="mt-4 border-t border-line text-[14px]">
          {rows.map(([term, detail]) => (
            <div key={term} className="flex justify-between gap-4 border-b border-line py-2.5">
              <dt className="shrink-0 whitespace-nowrap text-ink/70">{term}</dt>
              <dd className="text-right text-ink">{detail}</dd>
            </div>
          ))}
        </dl>
      )}
    </label>
  )
}
