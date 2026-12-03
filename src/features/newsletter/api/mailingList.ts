import { apiRequest } from '@/shared/api'
import { env } from '@/shared/config'

/**
 * Joins the mailing list: the API emails a confirmation link and answers the same
 * ("check_your_email") whether or not the address was already on the list.
 */
async function joinViaApi(email: string, source: string): Promise<void> {
  await apiRequest<{ status: 'check_your_email' }>('/api/v1/mailing-list/', {
    method: 'POST',
    body: { email, source },
  })
}

/** Placeholder: nothing is stored until the app runs against the API. */
async function joinPlaceholder(): Promise<void> {}

export const joinMailingList: (email: string, source: string) => Promise<void> =
  env.dataSource === 'api' ? joinViaApi : joinPlaceholder
