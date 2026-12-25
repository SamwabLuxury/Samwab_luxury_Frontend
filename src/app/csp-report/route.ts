import { receiveCspReport } from '@/server/cspReport'

// Browsers post what the Content Security Policy would have blocked (F39); never cached.
export const dynamic = 'force-dynamic'

// Only the request: Next passes the route's context second, which is not a logger.
export function POST(request: Request): Promise<Response> {
  return receiveCspReport(request)
}
