import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => undefined
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const matches = () => typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches

/** Whether the visitor has asked their device for less motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, matches)
}
