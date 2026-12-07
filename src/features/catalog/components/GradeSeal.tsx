import { Seal, type SealSize } from '@/shared/ui'
import type { Grade } from '../types'

/** The piece's grade, engraved as a seal. */
/** The grade in a seal; nothing at all for a piece that is not graded yet. */
export function GradeSeal({
  grade,
  size = 'sm',
  className,
}: {
  grade: Grade | null
  size?: SealSize
  className?: string
}) {
  if (!grade) return null
  return (
    <Seal
      caption={size === 'lg' || size === 'xs' ? undefined : 'Grade'}
      value={grade}
      size={size}
      label={`Grade: ${grade}`}
      {...(className ? { className } : {})}
    />
  )
}
