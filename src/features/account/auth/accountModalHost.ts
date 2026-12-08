import { createContext, useContext } from 'react'

/**
 * True inside a page frame that already shows the Sign in dialog (the site frame). Members-only
 * pages in other frames (checkout, the selling desk) show their own, so it is never missing and
 * never doubled.
 */
export const AccountModalHostContext = createContext(false)

export function useHasAccountModal(): boolean {
  return useContext(AccountModalHostContext)
}
