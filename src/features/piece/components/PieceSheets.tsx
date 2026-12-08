import { useState } from 'react'
import { Link } from '@/shared/router'
import { cn } from '@/shared/lib/cn'
import { Sheet } from '@/shared/ui'
import type { SizeGuide } from '../types'

interface SheetBase {
  /** "Lot 01 · Hermès Kelly 28". */
  eyebrow: string
  onClose: () => void
}

interface DescriptionSheetProps extends SheetBase {
  description: string
  specs: readonly { label: string; value: string }[]
  passportNumber: string
  /** "Drop 03 · Lot 01"; absent for vault pieces. */
  lot?: string
  passportHref: string
  onSizeGuide?: () => void
}

/** "Description" (Figma 03 · Description + size guide): the story and every recorded detail. */
export function DescriptionSheet({
  eyebrow,
  onClose,
  description,
  specs,
  passportNumber,
  lot,
  passportHref,
  onSizeGuide,
}: DescriptionSheetProps) {
  const rows = [
    ...specs.filter((spec) => spec.label !== 'Passport'),
    { label: 'Passport', value: `Nº ${passportNumber}`, copy: true },
    ...(lot ? [{ label: 'Lot', value: lot, copy: true }] : []),
  ]
  return (
    <Sheet title="Description" eyebrow={eyebrow} titleStyle="serif" side="right" onClose={onClose}>
      {description && <p className="text-ink/85">{description}</p>}
      <dl className="mt-5 overflow-hidden rounded-[4px] border border-line-gold text-[15px] md:text-xs">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[minmax(0,0.75fr)_minmax(0,1.6fr)] border-t border-line-gold first:border-t-0"
          >
            <dt className="bg-sand px-3 py-3 text-muted md:py-2.5">{row.label}</dt>
            <dd
              className={cn(
                'flex items-center justify-between gap-2 px-3 py-3 text-ink md:py-2.5',
                'copy' in row && 'font-mono',
              )}
            >
              {row.value}
              {'copy' in row && <CopyButton value={row.value} label={row.label} />}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 flex flex-wrap gap-x-6">
        {onSizeGuide && (
          <button
            type="button"
            onClick={onSizeGuide}
            className="inline-flex min-h-11 items-center text-ink underline underline-offset-4"
          >
            Size guide ›
          </button>
        )}
        <Link
          to={passportHref}
          className="inline-flex min-h-11 items-center text-ink underline underline-offset-4"
        >
          Open the passport ›
        </Link>
      </p>
    </Sheet>
  )
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => setCopied(true))
      }}
      className="-my-2 shrink-0 px-1 py-2 font-sans text-[13px] text-muted underline underline-offset-2 md:text-[10px]"
    >
      {copied ? 'Copied' : `Copy`}
      <span className="sr-only"> {label.toLowerCase()}</span>
    </button>
  )
}

interface SizeGuideSheetProps extends SheetBase {
  size: SizeGuide
}

const inches = (cm: number) => (Math.round((cm / 2.54) * 10) / 10).toString()

/** "Size guide": measured by hand in the vault, in centimetres or inches. */
export function SizeGuideSheet({ eyebrow, onClose, size }: SizeGuideSheetProps) {
  const [unit, setUnit] = useState<'cm' | 'in'>('cm')
  const columns = [
    ...(size.label ? [{ label: 'Size', value: size.label }] : []),
    ...size.measurements.map((measure) => ({
      label: measure.label,
      value: unit === 'cm' ? String(measure.cm) : inches(measure.cm),
    })),
  ]
  const [length, height, depth] = ['Length', 'Height', 'Depth'].map(
    (label) => size.measurements.find((measure) => measure.label === label)?.cm,
  )

  return (
    <Sheet title="Size guide" eyebrow={eyebrow} titleStyle="serif" side="right" onClose={onClose}>
      <div className="flex items-center justify-between">
        <p className="text-ink">Show in</p>
        <div role="group" aria-label="Units" className="flex rounded-full bg-sand p-1">
          {(['cm', 'in'] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              aria-pressed={unit === choice}
              onClick={() => setUnit(choice)}
              className={cn(
                'min-h-9 min-w-12 rounded-full px-3 text-[13px] md:min-h-7 md:text-[11px]',
                unit === choice ? 'bg-espresso text-cream' : 'text-muted',
              )}
            >
              {choice}
            </button>
          ))}
        </div>
      </div>
      {columns.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse overflow-hidden rounded-[4px] border border-line-gold text-center">
            <thead>
              <tr className="bg-sand text-[13px] text-muted md:text-[10px]">
                {columns.map((column) => (
                  <th
                    key={column.label}
                    scope="col"
                    className="border-l border-line-gold px-2 py-2.5 font-normal first:border-l-0"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="font-mono text-[15px] text-ink md:text-xs">
                {columns.map((column) => (
                  <td
                    key={column.label}
                    className="border-l border-line-gold px-2 py-3 first:border-l-0"
                  >
                    {column.value}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-[13px] md:text-[11px]">
        {unit === 'cm' ? 'Centimetres' : 'Inches'}. Measured by hand in our vault; may be off by up
        to 1 cm.
      </p>
      {length && height && depth && (
        <p className="mt-4 rounded-[4px] bg-sand p-4 text-ink">
          {unit === 'cm'
            ? `${length} × ${height} × ${depth} cm`
            : `${inches(length)} × ${inches(height)} × ${inches(depth)} in`}
          , length by height by depth.
        </p>
      )}
    </Sheet>
  )
}
