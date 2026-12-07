'use client'

import { createContext, useContext } from 'react'
import type { NavigationValue } from './types'

export const NavigationContext = createContext<NavigationValue | null>(null)

export function useNavigation(): NavigationValue {
  const value = useContext(NavigationContext)
  if (!value) throw new Error('Navigation is used outside a NavigationProvider.')
  return value
}
