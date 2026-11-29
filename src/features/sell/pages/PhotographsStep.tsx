import { paths } from '@/shared/config'
import { padNumber } from '@/shared/lib/text'
import { PhotoSlot } from '@/shared/ui'
import { StepFooter, StepHeader } from '../components/StepChrome'
import { photoSlots } from '../data/sell.data'
import { useSellDraft } from '../model/draft'

/** Decorative QR pattern for "Easier on your phone"; the real code comes from the upload service. */
const QR_CELLS = '1110111100101101011011101101001101110111010100111011101101'.split('')

/** Step II: eight photographs, each following a sample. */
export function PhotographsStep() {
  const { draft, update } = useSellDraft()
  const added = draft.photos.length
  const missing = photoSlots.filter((slot) => !draft.photos.includes(slot.id))

  function setPhoto(id: string, present: boolean) {
    update(
      'photos',
      present
        ? [...new Set([...draft.photos, id])]
        : draft.photos.filter((existing) => existing !== id),
    )
  }

  return (
    <>
      <StepHeader
        step="photographs"
        title="Eight photographs, in daylight."
        intro="Follow each sample. No filters or edits; we compare them with the piece when it reaches the vault."
      />
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_150px]">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photoSlots.map((slot, index) => {
            const done = draft.photos.includes(slot.id)
            return (
              <li key={slot.id}>
                <PhotoSlot
                  label={`${slot.label} photograph`}
                  className="aspect-square"
                  placeholder="+ Add"
                  onChange={(file) => setPhoto(slot.id, Boolean(file))}
                />
                <p className="mt-1.5 text-[10px] text-ink">
                  {padNumber(index + 1)} · {slot.label}
                </p>
                <p className={done ? 'text-[10px] text-gold' : 'text-[10px] text-muted'}>
                  {done ? 'Added' : 'hint' in slot ? slot.hint : 'To add'}
                </p>
              </li>
            )
          })}
        </ul>
        <div className="hidden rounded-[2px] border border-line bg-white p-3 sm:block">
          <div aria-hidden className="grid aspect-square grid-cols-8 gap-px">
            {QR_CELLS.concat(QR_CELLS.slice(0, 6)).map((cell, index) => (
              <span key={index} className={cell === '1' ? 'bg-ink' : 'bg-white'} />
            ))}
          </div>
          <p className="mt-3 text-[11px] text-ink">Easier on your phone</p>
          <p className="mt-1 text-[10px] text-muted">
            Scan to carry on with the camera. Photos land here as you take them.
          </p>
        </div>
      </div>
      <p className="mt-4 text-[10px] text-muted">
        {added} of {photoSlots.length}
        {missing.length > 0 &&
          ` · ${missing.length} to go: ${missing.map((slot) => slot.label.toLowerCase()).join(', ')}`}
      </p>
      <StepFooter
        step="photographs"
        back={{ label: 'Back to the piece', to: paths.sellStep('piece') }}
        continueLabel="Continue to condition"
      />
    </>
  )
}
