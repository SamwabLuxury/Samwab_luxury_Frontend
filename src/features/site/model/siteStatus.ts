import { useQuery } from '@/shared/api'
import { getSiteStatus, placeholderSiteStatus, type SiteStatusDto } from '../api/statusApi'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'

/** F36: asked once when the page opens (no polling: the database sleeps when nobody needs it). */
export function useSiteStatus() {
  return useQuery('site-status', (signal) =>
    live ? getSiteStatus(signal) : placeholderSiteStatus(),
  )
}

export type ServiceState = 'working' | 'down' | 'not_set_up' | 'not_answering' | 'checking'

/** What each row of the page depends on. The concierge is a person, so it isn't listed. */
export const checkedServices = [
  { name: 'Shop and piece pages', needs: ['database'] },
  { name: 'Checkout, United States', needs: ['database', 'payments'] },
  { name: 'Passports and Verify', needs: ['database'] },
  { name: 'Payments', needs: ['payments'] },
] as const

/** One row's state from the API's answer: down if anything it needs is down. */
export function serviceState(
  needs: readonly ('database' | 'payments')[],
  status: SiteStatusDto | undefined,
  failed: boolean,
): ServiceState {
  if (failed) return 'not_answering'
  if (!status) return 'checking'
  const states = needs.map((need) => status[need])
  if (states.includes('down')) return 'down'
  if (states.includes('not_set_up')) return 'not_set_up'
  return 'working'
}
