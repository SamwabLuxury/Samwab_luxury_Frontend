import { forwardToApi } from '@/server/forwardToApi'

// Every request goes to the backend as it comes; never cached or pre-rendered.
export const dynamic = 'force-dynamic'

export const GET = forwardToApi
export const HEAD = forwardToApi
export const POST = forwardToApi
export const PUT = forwardToApi
export const PATCH = forwardToApi
export const DELETE = forwardToApi
export const OPTIONS = forwardToApi
