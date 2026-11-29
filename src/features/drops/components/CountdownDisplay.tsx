import { padNumber } from '@/shared/lib/text'
import { useCountdown } from '../hooks/useCountdown'

interface CountdownDisplayProps {
  target: Date
  label?: string
}

/** Days / hours / minutes boxes counting down to `target`. */
export function CountdownDisplay({
  target,
  label = 'Time until the drop opens',
}: CountdownDisplayProps) {
  const { days, hours, minutes } = useCountdown(target)
  const units = [
    { label: 'Days', value: days },
    { label: 'Hrs', value: hours },
    { label: 'Min', value: minutes },
  ]

  return (
    <dl className="flex gap-2" aria-label={label}>
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex size-12 flex-col-reverse items-center justify-center border border-gold-soft/50"
        >
          <dt className="mt-1 text-[8px] tracking-[0.14em] text-white/70 uppercase">
            {unit.label}
          </dt>
          <dd className="text-base leading-none font-medium tabular-nums">
            {padNumber(unit.value)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
