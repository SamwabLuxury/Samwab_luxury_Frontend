import { useSession } from '@/features/account'
import { useQuery } from '@/shared/api'
import { placeholderSales } from '../api/placeholderSales'
import { apiSales, type SalesService } from '../api/salesApi'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'
export const salesService: SalesService = live ? apiSales : placeholderSales

/** Her sold bags she sends herself; null while signed out. */
export function useSales() {
  const { user } = useSession()
  return useQuery(user ? `sales:${user.email}` : null, (signal) => salesService.list(signal))
}

export function useSale(id: string | undefined) {
  const { user } = useSession()
  return useQuery(user && id ? `sale:${user.email}:${id}` : null, (signal) =>
    salesService.get(id!, signal),
  )
}
