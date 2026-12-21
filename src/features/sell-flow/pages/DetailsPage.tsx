import { useState, type FormEvent, type ReactNode } from 'react'
import { isApiError } from '@/shared/api'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, Navigate, notFound, useNavigate, useParams } from '@/shared/router'
import { Button, Field, SelectInput, TextInput } from '@/shared/ui'
import type { Completeness, DetailsChange, SellStatus, Submission } from '../api/sellApi'
import { Notice, SellBagFrame, StepHeading, chapterLabel } from '../components/SellBagFrame'
import { RoundChoice, TickBox, linkStyle, sellInput } from '../components/SellParts'
import { inWords } from '../lib/photos'
import { CONDITIONS, NOT_SURE, stepFor } from '../lib/steps'
import { sellService } from '../model/service'
import { useSellDraft } from '../model/useSellDraft'
import { Waiting } from './PhotosPage'

const SIZES = ['Mini', 'Small', 'Medium', 'Large', 'Extra large', NOT_SURE]
const COLOURS = [
  'Black',
  'White',
  'Beige',
  'Brown',
  'Grey',
  'Red',
  'Pink',
  'Blue',
  'Green',
  'Yellow',
  'Gold',
  'Silver',
  'Multicolour',
  'Other',
  NOT_SURE,
]
const MATERIALS = [
  'Lambskin',
  'Calfskin',
  'Caviar leather',
  'Exotic leather',
  'Canvas',
  'Coated canvas',
  'Suede',
  'Fabric',
  'Other',
  NOT_SURE,
]
const REPAIRS = ['None', 'Yes, by the brand', 'Yes, elsewhere'] as const
const COMES_WITH: { value: Completeness; label: string }[] = [
  { value: 'dust_bag', label: 'Dust bag' },
  { value: 'box', label: 'Box' },
  { value: 'authenticity_card', label: 'Authenticity card' },
  { value: 'receipt', label: 'Receipt' },
  { value: 'padlock_keys', label: 'Padlock and keys' },
  { value: 'extra_strap', label: 'Extra strap' },
]

/** The choices of a list, keeping a value she saved earlier that isn't on it. */
function choices(list: readonly string[], saved: string) {
  const all = saved && !list.includes(saved) ? [saved, ...list] : list
  return all.map((each) => ({ value: each, label: each }))
}

/**
 * S7 "About the bag." (chapter III): size, colour, material, year, the date code (or none),
 * condition, repairs and what comes with it. Continue saves them and asks for the check; the
 * next page then shows the bag her photos look like (S8).
 */
export function DetailsPage() {
  const { submissionId = '' } = useParams()
  const draft = useSellDraft(submissionId)
  if (draft.state === 'missing') notFound()
  if (!draft.submission || !draft.status) {
    return <Waiting chapter={2} failed={draft.state === 'error'} retry={draft.reload} />
  }
  // Already checked, or being checked: details can't change now.
  if (!draft.submission.can_change) {
    return <Navigate to={stepFor(draft.submission, draft.status)} replace />
  }
  return <Details key={draft.submission.id} submission={draft.submission} status={draft.status} />
}

interface Problems {
  year?: string
  code?: string
  condition?: string
}

function Details({ submission, status }: { submission: Submission; status: SellStatus }) {
  const navigate = useNavigate()
  const [size, setSize] = useState(submission.size_label)
  const [colour, setColour] = useState(submission.colour)
  const [material, setMaterial] = useState(submission.material)
  const [year, setYear] = useState(
    submission.production_year ? String(submission.production_year) : '',
  )
  const [code, setCode] = useState('')
  const [noCode, setNoCode] = useState(submission.serial_not_found)
  const [condition, setCondition] = useState(submission.declared_condition ?? '')
  const [repairs, setRepairs] = useState<string>(submission.declared_repairs || 'None')
  const [comes, setComes] = useState<Completeness[]>(submission.completeness)
  const [problems, setProblems] = useState<Problems>({})
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  const note = CONDITIONS.find((each) => each.value === condition)?.note

  function check(): Problems {
    const found: Problems = {}
    const thisYear = new Date().getFullYear()
    const asYear = Number(year)
    if (!year.trim()) found.year = 'Add the year, or your best guess.'
    else if (!/^\d{4}$/.test(year.trim()) || asYear < 1837 || asYear > thisYear) {
      found.year = `Add a year between 1837 and ${thisYear}.`
    }
    if (!noCode && !code.trim() && !submission.has_serial_code) {
      found.code = 'Add the code as it appears, or tick “None found”.'
    }
    if (!condition) found.condition = 'Choose the one closest to how it looks today.'
    return found
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = check()
    setProblems(found)
    setFailure(null)
    if (Object.keys(found).length > 0) return
    const change: DetailsChange = {
      size_label: size,
      colour,
      material,
      production_year: Number(year),
      serial_not_found: noCode,
      declared_condition: condition,
      declared_repairs: repairs,
      completeness: comes,
    }
    if (!noCode && code.trim()) change.serial_code = code.trim()
    if (noCode) change.serial_code = ''
    setBusy(true)
    try {
      await sellService.change(submission.id, change)
      await sellService.check(submission.id)
      // A bag sent back for more photos already has its design: straight to the check.
      navigate(
        submission.confirmed_product_model
          ? paths.sellBagCheck(submission.id)
          : paths.sellBagModel(submission.id),
      )
    } catch (error) {
      setBusy(false)
      setFailure(
        isApiError(error)
          ? error.message
          : 'We couldn’t save your details. Check your connection and try again.',
      )
    }
  }

  const named = [
    problems.year && 'the year',
    problems.code && 'the date code',
    problems.condition && 'the condition',
  ].filter((each): each is string => Boolean(each))

  return (
    <form noValidate onSubmit={(event) => void save(event)} aria-busy={busy}>
      <SellBagFrame
        chapter={2}
        actions={
          <>
            <Button type="submit" className="h-12 flex-1 px-6 lg:flex-none" disabled={busy}>
              {busy ? 'Saving…' : 'Continue'}
            </Button>
            <Link to={paths.sellBagPhotos(submission.id)} className={linkStyle}>
              Back to photos
            </Link>
          </>
        }
      >
        <StepHeading
          label={chapterLabel(2)}
          title="About the bag."
          intro="Tell us what you know. If you’re not sure, say so; an honest “not sure” is better than a guess."
        />
        {named.length > 0 && (
          <div className="mt-7">
            <Notice tone="problem">
              {named.length === 1
                ? `One thing to fix before you carry on: ${named[0]}.`
                : `${inWords(named.length)} things to fix before you carry on: ${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}.`}
            </Notice>
          </div>
        )}
        {failure && (
          <div className="mt-7">
            <Notice tone="problem">{failure}</Notice>
          </div>
        )}
        {!status.ready_to_check && (
          <div className="mt-7">
            <Notice>
              Some needed photos are still missing.{' '}
              <Link
                to={paths.sellBagPhotos(submission.id)}
                className="underline underline-offset-4"
              >
                See your photos
              </Link>
            </Notice>
          </div>
        )}

        <div className="mt-7 grid gap-x-7 gap-y-6 sm:grid-cols-2">
          <Field label="Size">
            <SelectInput
              className={sellInput}
              placeholder="Choose a size"
              options={choices(SIZES, submission.size_label)}
              value={size}
              onChange={(event) => setSize(event.target.value)}
            />
          </Field>
          <Field label="Colour">
            <SelectInput
              className={sellInput}
              placeholder="Choose a colour"
              options={choices(COLOURS, submission.colour)}
              value={colour}
              onChange={(event) => setColour(event.target.value)}
            />
          </Field>
          <Field label="Material">
            <SelectInput
              className={sellInput}
              placeholder="Choose a material"
              options={choices(MATERIALS, submission.material)}
              value={material}
              onChange={(event) => setMaterial(event.target.value)}
            />
          </Field>
          <Field label="Year" hint="An estimate is fine." error={problems.year}>
            <TextInput
              className={sellInput}
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={year}
              onChange={(event) => setYear(event.target.value)}
            />
          </Field>
        </div>

        <Field
          label="Date code or serial"
          hint="Usually inside, on a sticker or stamp. We never show it to buyers."
          error={problems.code}
          className="mt-6"
        >
          <TextInput
            className={sellInput}
            autoComplete="off"
            spellCheck={false}
            disabled={noCode}
            placeholder={submission.has_serial_code ? 'Saved. Type to change it.' : undefined}
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
        </Field>
        <TickBox
          className="mt-1"
          checked={noCode}
          onChange={(event) => {
            setNoCode(event.target.checked)
            if (event.target.checked) setCode('')
          }}
        >
          None found
        </TickBox>

        <Field label="Condition" hint={note} error={problems.condition} className="mt-5">
          <SelectInput
            className={sellInput}
            placeholder="Choose a condition"
            options={CONDITIONS.map(({ value, label }) => ({ value, label }))}
            value={condition}
            onChange={(event) => setCondition(event.target.value)}
          />
        </Field>

        <Group legend="Any repairs or restoration?">
          {REPAIRS.map((each) => (
            <RoundChoice
              key={each}
              name="repairs"
              value={each}
              checked={repairs === each}
              onChange={() => setRepairs(each)}
            >
              {each}
            </RoundChoice>
          ))}
        </Group>

        <Group legend="What comes with it?">
          {COMES_WITH.map((each) => (
            <TickBox
              key={each.value}
              className="items-center py-0"
              checked={comes.includes(each.value)}
              onChange={(event) =>
                setComes((now) =>
                  event.target.checked
                    ? [...now, each.value]
                    : now.filter((item) => item !== each.value),
                )
              }
            >
              {each.label}
            </TickBox>
          ))}
        </Group>
      </SellBagFrame>
    </form>
  )
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="mt-7">
      <legend className="text-[16px] text-ink md:text-[15px]">{legend}</legend>
      <div className={cn('mt-2 flex flex-wrap gap-x-7 gap-y-0')}>{children}</div>
    </fieldset>
  )
}
