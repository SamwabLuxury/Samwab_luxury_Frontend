import { useEffect, useId, useState } from 'react'
import { cn } from '@/shared/lib/cn'

interface PhotoSlotProps {
  label: string
  onChange?: (file: File | null) => void
  /** Line illustration or prompt shown while empty. */
  placeholder?: string
  className?: string
}

/** Dashed tile that takes a photo (camera on phones) and previews it. */
export function PhotoSlot({
  label,
  onChange,
  placeholder = '+ Your photo',
  className,
}: PhotoSlotProps) {
  const id = useId()
  const [preview, setPreview] = useState<string>()

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  return (
    <label
      htmlFor={id}
      className={cn(
        'relative flex cursor-pointer items-center justify-center overflow-hidden rounded-[2px] border border-dashed border-ink/40 bg-white text-[11px] text-ink hover:border-ink',
        className,
      )}
    >
      <span className="sr-only">{label}</span>
      {preview ? (
        <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <span aria-hidden>{placeholder}</span>
      )}
      <input
        id={id}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0] ?? null
          setPreview(file ? URL.createObjectURL(file) : undefined)
          onChange?.(file)
        }}
      />
    </label>
  )
}
