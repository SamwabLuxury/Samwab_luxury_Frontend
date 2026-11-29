import { padNumber } from '@/shared/lib/text'
import type { Drop } from '../types'

/** How a drop is named everywhere: "Drop 03". */
export function formatDropLabel(drop: Pick<Drop, 'number'>): string {
  return `Drop ${padNumber(drop.number)}`
}
