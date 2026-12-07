import { apiRequest } from '@/shared/api'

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
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? joinViaApi : joinPlaceholder

export interface MailingListAnswer {
  email: string
  status: 'confirmed' | 'unsubscribed'
}

/**
 * Confirms from the emailed link (`token` is its last part). Works for 7 days; twice is fine.
 * 400 invalid_link if it is bad, expired, or the address has unsubscribed since.
 */
function confirmViaApi(token: string) {
  return apiRequest<MailingListAnswer>('/api/v1/mailing-list/confirm/', {
    method: 'POST',
    body: { token },
  })
}

/** Leaves the list from any list email's link. Works for good; repeating is fine. */
function unsubscribeViaApi(token: string) {
  return apiRequest<MailingListAnswer>('/api/v1/mailing-list/unsubscribe/', {
    method: 'POST',
    body: { token },
  })
}

const placeholderAnswer =
  (status: MailingListAnswer['status']) => async (): Promise<MailingListAnswer> => ({
    email: 'you@example.com',
    status,
  })

export const confirmMailingList: (token: string) => Promise<MailingListAnswer> =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? confirmViaApi : placeholderAnswer('confirmed')

export const unsubscribeMailingList: (token: string) => Promise<MailingListAnswer> =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'
    ? unsubscribeViaApi
    : placeholderAnswer('unsubscribed')
