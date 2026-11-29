import type { Grade } from '../types'

/** The grade in words; pieces not graded yet say so. */
export function gradeLabel(grade: Grade | null): string {
  return grade ?? 'To be graded'
}
