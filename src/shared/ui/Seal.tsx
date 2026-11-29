import { cn } from '@/shared/lib/cn'

export type SealSize = 'xs' | 'sm' | 'md' | 'lg'

const sizes: Record<SealSize, { box: string; caption: string; value: string }> = {
  xs: { box: 'size-5', caption: 'hidden', value: 'text-[5px]' },
  sm: { box: 'size-11', caption: 'text-[5px]', value: 'text-[9px]' },
  md: { box: 'size-12', caption: 'text-[6px]', value: 'text-[10px]' },
  lg: { box: 'size-24', caption: 'text-[8px]', value: 'text-xl' },
}

interface SealProps {
  /** Main word in the seal, e.g. "Excellent". */
  value?: string | undefined
  /** Small caps line above the value, e.g. "Grade" or "Buyer". */
  caption?: string | undefined
  /** Dashed ring for things not yet set up or confirmed. */
  dashed?: boolean
  size?: SealSize
  label?: string | undefined
  className?: string
}

/** Round engraved seal: grades on passports, roles in the account menu. */
export function Seal({ value, caption, dashed = false, size = 'sm', label, className }: SealProps) {
  const s = sizes[size]
  return (
    <span
      role="img"
      aria-label={label ?? [caption, value].filter(Boolean).join(': ')}
      className={cn(
        'flex shrink-0 flex-col items-center justify-center rounded-full border border-gold-soft text-center',
        dashed ? 'border-dashed' : 'outline outline-offset-2 outline-gold-soft/60',
        s.box,
        className,
      )}
    >
      {caption && (
        <span className={cn('leading-none tracking-[0.18em] text-gold uppercase', s.caption)}>
          {caption}
        </span>
      )}
      {value && (
        <span className={cn('mt-0.5 font-serif leading-[1.05] text-ink italic', s.value)}>
          {value}
        </span>
      )}
    </span>
  )
}
