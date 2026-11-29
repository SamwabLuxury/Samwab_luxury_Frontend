import { routes } from '@/shared/config'
import { Field, SelectInput, TextInput } from '@/shared/ui'
import { StepFooter, StepHeader } from '../components/StepChrome'
import { colours, hardware, inclusions, materials, modelsByHouse, sizes } from '../data/sell.data'
import { useSellDraft } from '../model/draft'

const asChoices = (values: readonly string[]) => values.map((value) => ({ value, label: value }))

/** Step I: which piece, narrowed by house, model and specification. */
export function PieceStep() {
  const { draft, update } = useSellDraft()
  const piece = draft.piece
  const set = (patch: Partial<typeof piece>) => update('piece', { ...piece, ...patch })

  function search(query: string) {
    const needle = query.trim().toLowerCase()
    if (needle.length < 3) return
    for (const [house, models] of Object.entries(modelsByHouse)) {
      const model = models.find((name) => name.toLowerCase().includes(needle))
      if (model) return set({ house, model })
    }
  }

  const fields = [
    { label: 'House', key: 'house', options: Object.keys(modelsByHouse) },
    { label: 'Model', key: 'model', options: modelsByHouse[piece.house] ?? [] },
    { label: 'Size', key: 'size', options: sizes },
    { label: 'Material', key: 'material', options: materials },
    { label: 'Colour', key: 'colour', options: colours },
    { label: 'Hardware', key: 'hardware', options: hardware },
  ] as const

  return (
    <>
      <StepHeader
        step="piece"
        title="Which piece are you sending in?"
        intro="Narrow it down, or search by model or reference if you know it."
      />
      <Field label="Search by model or reference" className="mt-6">
        <TextInput
          placeholder="e.g. Classic Flap, or reference A01112"
          onChange={(event) => search(event.target.value)}
        />
      </Field>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {fields.map((field) => (
          <Field key={field.key} label={field.label}>
            <SelectInput
              options={asChoices(field.options)}
              value={piece[field.key]}
              onChange={(event) =>
                field.key === 'house'
                  ? set({
                      house: event.target.value,
                      model: modelsByHouse[event.target.value]?.[0] ?? '',
                    })
                  : set({ [field.key]: event.target.value })
              }
            />
          </Field>
        ))}
      </div>

      <fieldset className="mt-6">
        <legend className="text-xs text-ink">What came with it</legend>
        <div className="mt-3 flex flex-wrap gap-6">
          {inclusions.map((item) => (
            <label
              key={item}
              className="flex cursor-pointer items-center gap-2 text-[11px] text-ink"
            >
              <input
                type="checkbox"
                checked={piece.inclusions.includes(item)}
                onChange={() =>
                  set({
                    inclusions: piece.inclusions.includes(item)
                      ? piece.inclusions.filter((existing) => existing !== item)
                      : [...piece.inclusions, item],
                  })
                }
                className="size-4 accent-espresso"
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>

      <StepFooter
        step="piece"
        back={{ label: 'Save and finish later', to: routes.myVault }}
        continueLabel="Continue to photographs"
      />
    </>
  )
}
