import { apiSell, type SellService } from '../api/sellApi'
import { placeholderSell } from '../api/placeholderSell'

/** The real API on the live site; placeholder drafts in development and tests. */
export const sellService: SellService =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? apiSell : placeholderSell
