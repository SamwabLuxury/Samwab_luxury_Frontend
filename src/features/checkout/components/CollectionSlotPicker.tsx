import { useId } from 'react'
import { cn } from '@/shared/lib/cn'
import { parseLocalDate, toIsoDate, upcomingWorkingDays } from '@/shared/lib/date'
import type { CollectionSlot } from '../types'

interface CollectionSlotPickerProps {
  place: string
  readyFrom: string
  days: number
  times: readonly string[]
  value: CollectionSlot
  onChange: (slot: CollectionSlot) => void
}

/** Day tiles and time options for booking a collection at the vault. */
export function CollectionSlotPicker({
  place,
  readyFrom,
  days,
  times,
  value,
  onChange,
}: CollectionSlotPickerProps) {
  const name = useId()
  const ready = parseLocalDate(readyFrom)
  const options = upcomingWorkingDays(ready, days)

  return (
    <div className="rounded-[2px] bg-sand/80 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
        <p className="text-ink">Book a time at {place}</p>
        <p className="text-[10px] text-muted">
          Pieces ready from{' '}
          {ready
            .toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
            .replace(',', '')}
        </p>
      </div>

      <div role="radiogroup" aria-label="Day" className="mt-3 grid grid-cols-5 gap-1.5">
        {options.map((day) => {
          const iso = toIsoDate(day)
          const selected = iso === value.date
          return (
            <button
              key={iso}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange({ ...value, date: iso })}
              className={cn(
                'rounded-[2px] border py-2 text-center transition-colors',
                selected
                  ? 'border-espresso bg-espresso text-cream'
                  : 'border-line bg-paper text-ink hover:border-ink/40',
              )}
            >
              <span className="block text-[9px] tracking-[0.12em] uppercase">
                {day.toLocaleDateString('en-GB', { weekday: 'short' })}
              </span>
              <span className="block font-serif text-lg leading-tight">{day.getDate()}</span>
            </button>
          )
        })}
      </div>

      <div role="radiogroup" aria-label="Time" className="mt-3 flex flex-wrap gap-4 text-[11px]">
        {times.map((time) => (
          <label key={time} className="flex cursor-pointer items-center gap-1.5">
            <input
              type="radio"
              name={name}
              checked={value.time === time}
              onChange={() => onChange({ ...value, time })}
              className="size-3.5 accent-espresso"
            />
            {time}
          </label>
        ))}
      </div>
      <p className="mt-3 text-[10px] text-muted">
        Bring the ID you check out with. We open the seal with you; we message you on WhatsApp the
        day before.
      </p>
    </div>
  )
}
