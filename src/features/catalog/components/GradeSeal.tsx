import { Seal, type SealSize } from '@/shared/ui'
import type { Grade } from '../types'

/** The piece's grade, engraved as a seal. */
export function GradeSeal({ grade, size = 'sm' }: { grade: Grade; size?: SealSize }) {
  return (
    <Seal
      caption={size === 'lg' || size === 'xs' ? undefined : 'Grade'}
      value={grade}
      size={size}
      label={`Grade: ${grade}`}
    />
  )
}
