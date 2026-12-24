import { useState } from 'react'
import { useSellBrands } from '../model/useSellBrands'
import { isApiError, useQuery } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, Navigate, notFound, useNavigate, useParams } from '@/shared/router'
import { Button, Field, SelectInput, TextInput } from '@/shared/ui'
import type { Candidate, Named, SellStatus, Submission } from '../api/sellApi'
import {
  Notice,
  SellBagFrame,
  StepHeading,
  chapterLabel,
  monoLabel,
} from '../components/SellBagFrame'
import { bodyText, linkStyle, sellInput } from '../components/SellParts'
import { NOT_SURE, frontPhoto, stepFor } from '../lib/steps'
import { sellService } from '../model/service'
import { useSellDraft } from '../model/useSellDraft'
import { Waiting } from './PhotosPage'

/**
 * S8 "Is this your bag?" (chapter III). After she asks for the check, the photo service
 * suggests the design her photos look like: one (confirm it), a few (pick one), or none (choose
 * it herself). Confirming sends the bag on to the originality check (S9).
 */
export function ModelPage() {
  const { submissionId = '' } = useParams()
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return <Waiting chapter={2} failed={draft.state === 'error'} retry={draft.reload} />
  }
  const { submission, status } = draft
  if (status.status !== 'checking' || status.identification?.needs_confirmation === false) {
    return <Navigate to={stepFor(submission, status)} replace />
  }
  if (status.identification === null) return <Matching />
  return <Confirm key={submission.id} submission={submission} status={status} />
}

/** While the photo service looks at her photos (a few seconds; the page reads again by itself). */
function Matching() {
  return (
    <SellBagFrame chapter={2}>
      <StepHeading label={chapterLabel(2)} title="Is this your bag?" />
      <p role="status" className={cn(bodyText, 'mt-5')}>
        We’re matching your photos to the bags we know. A few seconds.
      </p>
    </SellBagFrame>
  )
}

const designName = (candidate: Candidate) =>
  `${candidate.brand.name} ${candidate.product_model.name}`

function Confirm({ submission, status }: { submission: Submission; status: SellStatus }) {
  const candidates = status.identification?.candidates ?? []
  const [choosing, setChoosing] = useState(candidates.length === 0)
  const [picked, setPicked] = useState(0)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const navigate = useNavigate()

  async function confirm(brand: string, model: string, typed = '') {
    setBusy(true)
    setFailure(null)
    try {
      // E62: a model she typed goes to a specialist; S10 then says the bag is in review.
      await (typed
        ? sellService.nameModel(submission.id, brand, typed)
        : sellService.identify(submission.id, brand, model))
      navigate(paths.sellBagCheck(submission.id))
    } catch (error) {
      setBusy(false)
      setFailure(
        isApiError(error)
          ? error.message
          : 'We couldn’t save that. Check your connection and try again.',
      )
    }
  }

  if (choosing) {
    return (
      <ChooseYourself
        submission={submission}
        suggested={status.identification?.suggested_brand ?? null}
        noMatch={candidates.length === 0}
        busy={busy}
        failure={failure}
        onBack={candidates.length > 0 ? () => setChoosing(false) : null}
        onChoose={(brand, model, typed) => void confirm(brand, model, typed)}
      />
    )
  }

  const facts = [submission.size_label, submission.material]
    .filter((each) => each && each !== NOT_SURE)
    .join(' · ')
  const photo = frontPhoto(status)
  const problem = failure && (
    <div className="mt-6">
      <Notice tone="problem">{failure}</Notice>
    </div>
  )

  if (candidates.length === 1) {
    const [only] = candidates as [Candidate]
    return (
      <SellBagFrame
        chapter={2}
        actions={
          <>
            <Button
              className="h-12 flex-1 px-6 lg:flex-none"
              disabled={busy}
              onClick={() => void confirm(only.brand.slug, only.product_model.slug)}
            >
              {busy ? 'Saving…' : 'Yes, that’s it'}
            </Button>
            <button type="button" className={linkStyle} onClick={() => setChoosing(true)}>
              It’s a different model
            </button>
          </>
        }
      >
        <StepHeading
          label={chapterLabel(2)}
          title="Is this your bag?"
          intro="We suggested it from your photos. If it’s not right, pick another; you know your bag."
        />
        <div className="mt-7 grid gap-5 rounded-[2px] bg-sand p-4 sm:grid-cols-[200px_minmax(0,1fr)] md:p-6">
          {photo ? (
            <img src={photo} alt="Your front photo" className="aspect-[5/6] w-full object-cover" />
          ) : (
            <span aria-hidden className="aspect-[5/6] w-full bg-paper" />
          )}
          <div>
            <p className={cn(monoLabel, 'tracking-[0.08em] text-ink/80')}>We think it’s</p>
            <p className="mt-2.5 font-serif text-[26px] leading-tight text-ink md:text-[30px]">
              {designName(only)}
            </p>
            {facts && <p className="mt-2.5 text-[15px] text-ink/80 md:text-[14px]">{facts}</p>}
            <p className="mt-2.5 text-[14px] text-ink/70 md:text-[13px]">
              Matched from your photos.
            </p>
          </div>
        </div>
        {problem}
      </SellBagFrame>
    )
  }

  const chosen = candidates[picked]
  return (
    <SellBagFrame
      chapter={2}
      actions={
        <>
          <Button
            className="h-12 flex-1 px-6 lg:flex-none"
            disabled={busy || !chosen}
            onClick={() => chosen && void confirm(chosen.brand.slug, chosen.product_model.slug)}
          >
            {busy ? 'Saving…' : 'Confirm'}
          </Button>
          <Link to={routes.sell} className={linkStyle}>
            Finish later
          </Link>
        </>
      }
    >
      <StepHeading
        label={chapterLabel(2)}
        title="It’s one of these."
        intro="A few models look alike from photos. Pick the one that’s yours."
      />
      <fieldset className="mt-7">
        <legend className="sr-only">Your bag’s model</legend>
        <div className="space-y-3">
          {candidates.map((candidate, index) => (
            <label
              key={candidate.product_model.slug}
              className={cn(
                'flex cursor-pointer items-center gap-4 rounded-[2px] border bg-paper p-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink md:p-4',
                index === picked ? 'border-ink bg-white' : 'border-line',
              )}
            >
              {photo ? (
                <img src={photo} alt="" className="h-[78px] w-16 shrink-0 object-cover" />
              ) : (
                <span aria-hidden className="h-[78px] w-16 shrink-0 bg-sand" />
              )}
              <span className="flex-1">
                <span className="block text-[16px] text-ink md:text-[15px]">
                  {designName(candidate)}
                  {submission.size_label && submission.size_label !== NOT_SURE
                    ? `, ${submission.size_label}`
                    : ''}
                </span>
                {facts && (
                  <span className="mt-1 block text-[14px] text-ink/70 md:text-[13px]">
                    {submission.material !== NOT_SURE ? submission.material : ''}
                  </span>
                )}
              </span>
              <input
                type="radio"
                name="design"
                checked={index === picked}
                onChange={() => setPicked(index)}
                className="size-5 shrink-0 accent-espresso"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <button type="button" className={cn(linkStyle, 'mt-3')} onClick={() => setChoosing(true)}>
        None of these, I’ll choose
      </button>
      {problem}
    </SellBagFrame>
  )
}

function ChooseYourself({
  submission,
  suggested,
  noMatch,
  busy,
  failure,
  onBack,
  onChoose,
}: {
  submission: Submission
  /** E71: the house from the photos, which fills the Brand box first. */
  suggested: Named | null
  noMatch: boolean
  busy: boolean
  failure: string | null
  onBack: (() => void) | null
  onChoose: (brand: string, model: string, typed: string) => void
}) {
  const brands = useSellBrands()
  const [brand, setBrand] = useState(suggested?.slug ?? submission.claimed_brand?.slug ?? '')
  // "No match found" only when the photos named neither the model nor the house.
  const nothingKnown = noMatch && !suggested
  const [model, setModel] = useState('')
  // S8 "Not in the list? Type the name" (E62): one or the other, never both.
  const [typed, setTyped] = useState('')
  const typedName = typed.trim().replace(/\s+/g, ' ')
  const designs = useQuery(brand ? `sell-designs:${brand}` : null, (signal) =>
    sellService.designs(brand, signal),
  )
  const list = designs.data ?? []
  const brandName = brands.find((each) => each.slug === brand)?.name ?? ''

  return (
    <SellBagFrame
      chapter={2}
      actions={
        <>
          <Button
            className="h-12 flex-1 px-6 lg:flex-none"
            disabled={busy || !brand || (!model && typedName.length < 2)}
            onClick={() => onChoose(brand, model, model ? '' : typedName)}
          >
            {busy ? 'Saving…' : 'Continue'}
          </Button>
          {onBack ? (
            <button type="button" className={linkStyle} onClick={onBack}>
              Back
            </button>
          ) : (
            <Link to={routes.sell} className={linkStyle}>
              Finish later
            </Link>
          )}
        </>
      }
    >
      <StepHeading
        label={chapterLabel(2)}
        title="Which model is it?"
        intro={
          nothingKnown
            ? 'We couldn’t match it from the photos alone. That’s normal for some bags; choose it yourself.'
            : noMatch
              ? `It looks like ${suggested?.name ?? 'this house'}. Choose the model, or type its name if it isn’t in the list.`
              : 'Choose your bag’s house, then its model.'
        }
      />
      {nothingKnown && (
        <div className="mt-7">
          <Notice>No match found. Our team still checks your photos either way.</Notice>
        </div>
      )}
      <Field label="Brand" className="mt-7">
        <SelectInput
          className={sellInput}
          placeholder="Choose a brand"
          options={brands.map((each) => ({ value: each.slug, label: each.name }))}
          value={brand}
          onChange={(event) => {
            // A new house starts the model again.
            setBrand(event.target.value)
            setModel('')
            setTyped('')
          }}
        />
      </Field>
      <Field
        label="Model"
        className="mt-6"
        hint={
          brand && designs.data
            ? `Start typing to search. ${list.length} ${brandName} bag ${list.length === 1 ? 'model' : 'models'}.`
            : undefined
        }
      >
        <SelectInput
          className={sellInput}
          placeholder="Choose a model"
          disabled={!brand}
          options={list.map((each) => ({ value: each.slug, label: each.name }))}
          value={model}
          onChange={(event) => {
            setModel(event.target.value)
            if (event.target.value) setTyped('')
          }}
        />
      </Field>
      <Field
        label="Not in the list? Type the name"
        className="mt-6"
        hint={
          typedName.length >= 2
            ? 'A specialist matches it to the right model. You’ll have an answer within 60 minutes.'
            : undefined
        }
      >
        <TextInput
          className={sellInput}
          placeholder="e.g. Trendy CC"
          autoComplete="off"
          maxLength={120}
          disabled={!brand}
          value={typed}
          onChange={(event) => {
            setTyped(event.target.value)
            if (event.target.value.trim()) setModel('')
          }}
        />
      </Field>
      {failure && (
        <div className="mt-6">
          <Notice tone="problem">{failure}</Notice>
        </div>
      )}
    </SellBagFrame>
  )
}
