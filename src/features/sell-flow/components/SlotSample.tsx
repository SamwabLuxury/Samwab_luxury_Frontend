import { cn } from '@/shared/lib/cn'

/**
 * A slot's sample. The Figma shows a sample photo for each slot; until those photos arrive with
 * the design export, a sand tile with the slot's number and a line drawing of a bag stands in.
 */
export function SlotSample({
  number,
  label,
  className,
}: {
  number: string
  label: string
  className?: string
}) {
  return (
    <figure
      className={cn('relative flex items-center justify-center overflow-hidden bg-sand', className)}
      aria-label={`Sample: ${label}`}
    >
      <svg viewBox="0 0 120 96" aria-hidden className="h-auto w-[56%] text-ink/25" fill="none">
        <path
          d="M38 34c0-12 10-20 22-20s22 8 22 20"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="16" y="34" width="88" height="54" rx="6" stroke="currentColor" strokeWidth="3" />
        <path d="M16 52h88" stroke="currentColor" strokeWidth="2" />
        <rect x="54" y="46" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="absolute top-2 left-2.5 font-mono text-[11px] text-ink/50">{number}</span>
    </figure>
  )
}
