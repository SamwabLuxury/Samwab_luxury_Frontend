import { useSearchParams } from 'react-router'
import { currentDrop } from '../data/drops.mock'
import { DROP_PHASES, type DropPhase } from '../types'

export const DROP_PHASE_PARAM = 'phase'

function isDropPhase(value: string | null): value is DropPhase {
  return DROP_PHASES.includes(value as DropPhase)
}

/**
 * The phase the home page should render. `?phase=teaser` (etc.) overrides the drop's real
 * phase so every state can be previewed and reviewed against the design.
 */
export function useDropPhase(): DropPhase {
  const [params] = useSearchParams()
  const requested = params.get(DROP_PHASE_PARAM)
  return isDropPhase(requested) ? requested : currentDrop.phase
}
