import { useId, useState, type ReactNode } from 'react'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Field, Media, TextButton, TextInput } from '@/shared/ui'
import { StepFooter, StepHeader } from '../components/StepChrome'
import { knownMarks, sampleThumb } from '../data/sell.data'
import { useSellDraft, type SellDraft } from '../model/draft'

type Condition = SellDraft['condition']

function Question({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <section className="border-t border-line py-5">
      <h2 className="text-xs font-medium text-ink">{title}</h2>
      {hint && <p className="mt-1 text-[10px] text-muted">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function InlineRadios<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  const name = useId()
  return (
    <div className="flex flex-wrap gap-5 text-[11px]">
      {options.map((option) => (
        <label key={option.value} className="flex cursor-pointer items-center gap-1.5">
          <input
            type="radio"
            name={name}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="size-3.5 accent-espresso"
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}

/** Step III: known marks, repairs, materials, how it came to the seller, and proof. */
export function ConditionStep() {
  const { draft, update } = useSellDraft()
  const condition = draft.condition
  const house = draft.piece.house
  const set = (patch: Partial<Condition>) => update('condition', { ...condition, ...patch })
  const [editing, setEditing] = useState<string>()
  const marked = Object.keys(condition.marks)

  function toggleMark(mark: string) {
    const marks = { ...condition.marks }
    if (mark in marks) delete marks[mark]
    else marks[mark] = ''
    set({ marks })
  }

  return (
    <>
      <StepHeader
        step="condition"
        title="Tell us what you know."
        intro="Be plain about wear. Every mark you mention is checked against your photographs when the piece reaches the vault."
      />
      <div className="mt-6">
        <Question
          title="Marks you know of"
          hint="Choose any you’ve noticed. We tie each one to a photograph."
        >
          <div className="flex flex-wrap gap-2">
            {[...knownMarks, 'None that I know of'].map((mark) => {
              const none = mark === 'None that I know of'
              const active = none ? marked.length === 0 : mark in condition.marks
              return (
                <button
                  key={mark}
                  type="button"
                  aria-pressed={active}
                  onClick={() => (none ? set({ marks: {} }) : toggleMark(mark))}
                  className={cn(
                    'h-7 rounded-full border px-3 text-[10px]',
                    active ? 'border-ink bg-white text-ink' : 'border-transparent bg-sand text-ink',
                  )}
                >
                  {mark}
                </button>
              )
            })}
          </div>
          {marked.length > 0 && (
            <ul className="mt-3 divide-y divide-line rounded-[2px] border border-line bg-white">
              {marked.map((mark) => (
                <li key={mark} className="flex items-center gap-3 px-3 py-2.5">
                  <Media asset={sampleThumb} className="size-8 shrink-0" />
                  <div className="min-w-0 flex-1 text-[11px]">
                    <p className="text-ink">{mark}</p>
                    {editing === mark ? (
                      <TextInput
                        autoFocus
                        value={condition.marks[mark] ?? ''}
                        onChange={(event) =>
                          set({ marks: { ...condition.marks, [mark]: event.target.value } })
                        }
                        onBlur={() => setEditing(undefined)}
                        className="mt-1 h-8"
                      />
                    ) : (
                      <p className="text-[10px] text-muted">
                        {condition.marks[mark] ? `“${condition.marks[mark]}”` : 'No note yet'}
                      </p>
                    )}
                  </div>
                  <TextButton onClick={() => setEditing(mark)}>Edit note</TextButton>
                </li>
              ))}
            </ul>
          )}
        </Question>

        <Question title="Repairs or restoration">
          <InlineRadios
            value={condition.repairs}
            onChange={(repairs) => set({ repairs })}
            options={[
              { value: 'none', label: 'None' },
              { value: 'by-house', label: `Yes, by ${house}` },
              { value: 'elsewhere', label: 'Yes, elsewhere' },
            ]}
          />
        </Question>

        <Question
          title="Is any part exotic skin?"
          hint="Pieces with exotic skin can only be sold in the country they are in."
        >
          <InlineRadios
            value={condition.exotic}
            onChange={(exotic) => set({ exotic })}
            options={[
              { value: 'no', label: 'No' },
              { value: 'yes', label: 'Yes' },
              { value: 'unsure', label: 'I’m not sure' },
            ]}
          />
        </Question>

        <Question title="How it came to you">
          <InlineRadios
            value={condition.origin}
            onChange={(origin) => set({ origin })}
            options={[
              { value: 'new', label: `Bought new from ${house}` },
              { value: 'pre-owned', label: 'Bought pre-owned' },
              { value: 'gift', label: 'A gift' },
            ]}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Year bought" hint="An estimate is fine.">
              <TextInput
                inputMode="numeric"
                value={condition.yearBought}
                onChange={(event) => set({ yearBought: event.target.value })}
              />
            </Field>
            <Field label="Where (optional)" hint="City or boutique.">
              <TextInput
                placeholder="e.g. a boutique or city"
                value={condition.where}
                onChange={(event) => set({ where: event.target.value })}
              />
            </Field>
          </div>
        </Question>

        <Question
          title="Proof it’s yours"
          hint="Anything that shows the piece is yours to sell. We keep it private."
        >
          <ul className="divide-y divide-line rounded-[2px] border border-line bg-white text-[11px]">
            <li className="flex items-center justify-between px-3 py-2.5">
              <span>
                <span className="block text-ink">Authenticity card</span>
                <span className="block text-[10px] text-muted">Photographed in step II</span>
              </span>
              <TextButton>View</TextButton>
            </li>
            <li className="flex items-center justify-between px-3 py-2.5">
              <span>
                <span className="block text-ink">Receipt or invoice</span>
                <span className="block text-[10px] text-muted">Not added · a photo or PDF</span>
              </span>
              <TextButton>Add a file</TextButton>
            </li>
          </ul>
        </Question>
      </div>
      <StepFooter
        step="condition"
        back={{ label: 'Back to photographs', to: paths.sellStep('photographs') }}
        continueLabel="Continue to price"
      />
    </>
  )
}
