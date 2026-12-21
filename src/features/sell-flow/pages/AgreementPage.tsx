import { useState, type FormEvent } from 'react'
import { isApiError, useQuery } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, Navigate, useNavigate, useSearchParams } from '@/shared/router'
import { Button, Field, TextInput } from '@/shared/ui'
import type { SellStatus, Submission } from '../api/sellApi'
import {
  Notice,
  SellBagFrame,
  StepHeading,
  chapterLabel,
  monoLabel,
} from '../components/SellBagFrame'
import { TickBox, linkStyle, sellInput } from '../components/SellParts'
import { dollars } from '../lib/steps'
import { sellService } from '../model/service'
import { useAcceptedDraft } from '../model/useAcceptedDraft'

/**
 * S14 "The agreement." (chapter VI): what she receives at her price, the five points she ticks
 * herself (nothing is ticked for her), and her typed name, which signs the consignment
 * agreement in force. "Agree and list it" puts the bag live (S15).
 */
export function AgreementPage() {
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
    <Agreement
      submission={found.submission}
      status={found.status}
      ask={ask}
      floor={floor}
      offers={search.get('offers') !== 'no'}
    />
  )
}

interface Props {
  submission: Submission
  status: SellStatus
  ask: number
  floor: number | null
  /** "Let buyers make offers" from S11 (E62). */
  offers: boolean
}

function Agreement({ submission, ask, floor, offers }: Props) {
  const navigate = useNavigate()
  const preview = useQuery(`sell-preview:${submission.id}:${ask}`, (signal) =>
    sellService.payoutPreview(submission.id, ask, signal),
  )
  const points = useQuery('sell-agreement-points', (signal) => sellService.agreementPoints(signal))
  const agreement = useQuery('sell-agreement', (signal) => sellService.agreement(signal))
  const [ticked, setTicked] = useState<string[]>([])
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [needsId, setNeedsId] = useState(false)

  const list = points.data ?? []
  const published = agreement.data ?? null
  const unpublished = agreement.status === 'success' && agreement.data === null
  const allTicked = list.length > 0 && list.every((point) => ticked.includes(point.code))
  const ready = allTicked && name.trim().length > 1 && published !== null && !busy

  async function listIt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!ready || !published) return
    setBusy(true)
    setFailure(null)
    setNeedsId(false)
    try {
      await sellService.list(submission.id, {
        ask_minor: ask,
        floor_minor: floor,
        takes_offers: offers,
        agreement_version: published.version,
        signed_name: name.trim(),
        agreed: ticked,
      })
      navigate(paths.sellBagListed(submission.id, ask))
    } catch (error) {
      setBusy(false)
      if (isApiError(error, 'payouts_not_set_up')) {
        // E58: payouts are required and not finished: back to S13, her ticks don't matter yet.
        navigate(paths.sellBagPayouts(submission.id, ask, floor, offers))
        return
      }
      if (isApiError(error, 'identity_not_verified')) {
        // E59: her ID is required and not confirmed yet: the step lives in seller sign-up.
        setNeedsId(true)
        return
      }
      if (isApiError(error, 'legal_document_not_current')) {
        // A newer agreement was published while she read: she reads and ticks it again.
        setTicked([])
        agreement.retry()
        setFailure(
          'The agreement was updated while you read it. Read it again, then tick each point.',
        )
        return
      }
      setFailure(
        isApiError(error)
          ? error.message
          : 'We couldn’t list your bag. Check your connection and try again.',
      )
    }
  }

  return (
    <form noValidate onSubmit={(event) => void listIt(event)} aria-busy={busy}>
      <SellBagFrame
        chapter={5}
        actions={
          <>
            <Button type="submit" className="h-12 flex-1 px-6 lg:flex-none" disabled={!ready}>
              {busy ? 'Listing your bag…' : 'Agree and list it'}
            </Button>
            <Link
              to={paths.sellBagPayouts(submission.id, ask, floor, offers)}
              className={linkStyle}
            >
              Back
            </Link>
          </>
        }
      >
        <StepHeading
          label={chapterLabel(5)}
          title="The agreement."
          intro="Tick each one yourself. Nothing here is ticked for you."
        />
        <div
          aria-live="polite"
          className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-[2px] bg-sand px-5 py-4"
        >
          <p>
            <span className={cn(monoLabel, 'block tracking-[0.06em] text-ink/80')}>
              At your price of {dollars(ask)}
            </span>
            {preview.data && (
              <span className="mt-1 block text-[17px] text-ink md:text-[16px]">
                You receive {dollars(preview.data.you_receive.amount)}
              </span>
            )}
          </p>
          {preview.data && (
            <p className="font-mono text-[14px] text-ink/80">
              Fee {dollars(preview.data.fee.amount)}
            </p>
          )}
        </div>

        {unpublished && (
          <div className="mt-6">
            <Notice tone="problem">
              The consignment agreement isn’t published yet, so bags can’t be listed today. Your bag
              and your price are saved; we’ll email you when you can list it.
            </Notice>
          </div>
        )}

        <fieldset className="mt-6">
          <legend className="sr-only">The five points of the agreement</legend>
          <ul className="border-b border-line">
            {list.map((point) => (
              <li key={point.code} className="border-t border-line first:border-t-0">
                <TickBox
                  checked={ticked.includes(point.code)}
                  onChange={(event) =>
                    setTicked((now) =>
                      event.target.checked
                        ? [...now, point.code]
                        : now.filter((code) => code !== point.code),
                    )
                  }
                >
                  {point.text}
                </TickBox>
              </li>
            ))}
          </ul>
        </fieldset>
        <Link
          to={paths.legalDocument('consignment_agreement')}
          target="_blank"
          className={cn(linkStyle, 'mt-3')}
        >
          Read the full consignment agreement
        </Link>

        <Field
          label="Your full name, to sign"
          hint="Typing your name signs the consignment agreement."
          className="mt-6"
        >
          <TextInput
            className={sellInput}
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <p className="mt-6 text-[16px] text-ink md:text-[15px]">
          Do you agree to move forward with the next step?
        </p>
        <p className="mt-3 text-[14px] text-ink/80 md:text-[13px]">
          {allTicked
            ? name.trim().length > 1
              ? 'Ready to list.'
              : 'Type your name to sign.'
            : `Tick all ${list.length === 5 ? 'five' : list.length} to continue.`}
        </p>
        {failure && (
          <div className="mt-6">
            <Notice tone="problem">{failure}</Notice>
          </div>
        )}
        {needsId && (
          <div className="mt-6">
            <Notice tone="problem">
              Confirm it’s you to list it: a photo of your ID and a selfie, on Stripe’s page. Then
              come back to this page.{' '}
              <Link
                to={`${routes.becomeSeller}?step=identity`}
                className="underline underline-offset-4"
              >
                Confirm it’s you
              </Link>
            </Notice>
          </div>
        )}
      </SellBagFrame>
    </form>
  )
}
