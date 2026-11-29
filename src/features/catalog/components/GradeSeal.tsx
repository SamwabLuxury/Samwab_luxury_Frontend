import { Seal, type SealSize } from '@/shared/ui'
import { gradeLabel } from '../lib/grade'
import type { Grade } from '../types'

/** The piece's grade, engraved as a seal. */
export function GradeSeal({ grade, size = 'sm' }: { grade: Grade | null; size?: SealSize }) {
  return (
    <Seal
      caption={size === 'lg' || size === 'xs' ? undefined : 'Grade'}
      value={grade ?? 'Pending'}
      dashed={grade === null}
      size={size}
      label={`Grade: ${gradeLabel(grade)}`}
    />
  )
}
