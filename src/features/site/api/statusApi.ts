import { apiRequest } from '@/shared/api'

/** E69: whether the database and payments answer, checked at most once a minute. */
export interface SiteStatusDto {
  checked_at: string
  database: 'working' | 'down'
  payments: 'working' | 'down' | 'not_set_up'
}

export const getSiteStatus = (signal?: AbortSignal) =>
  apiRequest<SiteStatusDto>('/api/v1/status/', signal ? { signal } : {})

/** Sample data: everything working, as of now. */
export const placeholderSiteStatus = async (): Promise<SiteStatusDto> => ({
  checked_at: new Date().toISOString(),
  database: 'working',
  payments: 'working',
})
