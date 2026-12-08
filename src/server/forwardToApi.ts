/**
 * Passes /api/ and /_allauth/ requests to the Samwab backend, so the browser only ever talks to
 * this site and the login and CSRF cookies stay first-party. (Before Next.js, the Cloudflare
 * Worker in worker/index.ts did this; the behaviour is the same.)
 *
 * The backend sees Cloudflare's address for every visitor, so the visitor's own goes in
 * X-Samwab-Client-IP, proven by a secret shared with the backend (X-Samwab-Proxy-Secret). Set it
 * with `npx wrangler secret put SAMWAB_PROXY_SECRET`; never commit it, log it or put it in a
 * NEXT_PUBLIC_ variable. Without it, nothing breaks.
 */
import { apiOrigin } from '@/seo/api'

/** Headers a proxy must not pass on (RFC 9110 §7.6.1), plus ones fetch sets itself. */
const HOP_BY_HOP = [
  'connection',
  'keep-alive',
  'proxy-connection',
  'transfer-encoding',
  'upgrade',
  'te',
  'trailer',
  'host',
  'content-length',
]

const isLocalDevelopment = () => process.env.NODE_ENV === 'development'

function upstreamHeaders(request: Request, origin: string): Headers {
  const headers = new Headers(request.headers)
  for (const name of HOP_BY_HOP) headers.delete(name)
  // Never pass on a client's own claim to these; only this site sets them.
  headers.delete('x-samwab-client-ip')
  headers.delete('x-samwab-proxy-secret')
  const secret = process.env.SAMWAB_PROXY_SECRET
  if (secret) {
    headers.set('x-samwab-client-ip', request.headers.get('cf-connecting-ip') ?? '')
    headers.set('x-samwab-proxy-secret', secret)
  }
  if (isLocalDevelopment()) {
    // On localhost the backend's CSRF check does not know this origin; present its own, as the
    // Vite dev server used to.
    if (headers.has('origin')) headers.set('origin', origin)
    const referer = headers.get('referer')
    if (referer) headers.set('referer', referer.replace(/^https?:\/\/[^/]+/, origin))
  }
  return headers
}

/**
 * The backend says how long an answer may be kept (backend E37: `public, max-age=30` for the
 * shop, `private, no-cache` for anything personal). Its word stands for a plain successful read
 * that sets no cookie; everything else is `no-store`, as before.
 */
function cacheControl(upstream: Response, method: string): string {
  const said = upstream.headers.get('cache-control')
  const plainRead = (method === 'GET' || method === 'HEAD') && upstream.status === 200
  if (!said || !plainRead || upstream.headers.getSetCookie().length > 0) return 'no-store'
  return said
}

function downstreamHeaders(upstream: Response, method: string): Headers {
  const headers = new Headers()
  upstream.headers.forEach((value, name) => {
    // The body below is already decoded; let the platform encode it again.
    if (name === 'set-cookie' || name === 'content-encoding' || name === 'content-length') return
    if (HOP_BY_HOP.includes(name)) return
    headers.set(name, value)
  })
  for (const cookie of upstream.headers.getSetCookie()) {
    // Cookies belong to this site, not the backend's domain (only matters on localhost).
    headers.append(
      'set-cookie',
      isLocalDevelopment() ? cookie.replace(/;\s*domain=[^;]*/i, '') : cookie,
    )
  }
  headers.set('cache-control', cacheControl(upstream, method))
  return headers
}

export async function forwardToApi(request: Request): Promise<Response> {
  const origin = apiOrigin()
  const incoming = new URL(request.url)
  const target = new URL(incoming.pathname + incoming.search, origin)
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'

  let upstream: Response
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers: upstreamHeaders(request, origin),
      body: hasBody ? await request.arrayBuffer() : null,
      // Hand redirects back to the browser rather than following them here.
      redirect: 'manual',
      cache: 'no-store',
    })
  } catch {
    return Response.json(
      {
        code: 'service_unavailable',
        detail: 'We can’t reach our servers right now. Try again in a minute.',
      },
      { status: 502, headers: { 'cache-control': 'no-store' } },
    )
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: downstreamHeaders(upstream, request.method),
  })
}
