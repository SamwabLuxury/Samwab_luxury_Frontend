import { useContext } from 'react'
import { BagContext, type BagContextValue } from './bagContext'

export function useBag(): BagContextValue {
  const context = useContext(BagContext)
  if (!context) throw new Error('useBag must be used inside <BagProvider>')
  return context
}
