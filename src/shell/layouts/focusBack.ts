import { routes } from '@/shared/config'

/** The link in the top-left corner of the focus layout. */
export interface FocusBack {
  label: string
  to: string
}

/** Where each focus page leads back to: checkout to the bag, an order to the shop. */
export function focusBackFor(pathname: string): FocusBack {
  if (pathname === routes.checkout) return { label: '← Back to bag', to: routes.bag }
  if (pathname.startsWith('/orders/')) return { label: 'Continue shopping', to: routes.shop }
  return { label: 'Back to shop', to: routes.shop }
}
