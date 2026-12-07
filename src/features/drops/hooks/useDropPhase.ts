import { useSearchParams } from '@/shared/router'
import { DROP_PHASES, type DropPhase } from '../types'

export const DROP_PHASE_PARAM = 'phase'

function isDropPhase(value: string | null): value is DropPhase {
  return DROP_PHASES.includes(value as DropPhase)
}

/**
 * The phase the home page should render. `?phase=teaser` (etc.) overrides the drops' real
 * phase so every state can be previewed and reviewed against the design.
 */
export function useDropPhase(fallback: DropPhase | null): DropPhase | null {
  const [params] = useSearchParams()
  const requested = params.get(DROP_PHASE_PARAM)
  return isDropPhase(requested) ? requested : fallback
}
