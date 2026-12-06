/**
 * Cloudflare Worker for samwabluxury.com.
 *
 * The browser only ever talks to this site. Requests for the API (/api/ and /_allauth/) are
 * passed to the Samwab backend (method, headers, cookies, body), so the login and CSRF cookies
 * stay first-party. Everything else is the built web app from /dist.
 *
 * The backend sees Cloudflare's address for every visitor, so the Worker also tells it the
 * visitor's own (X-Samwab-Client-IP), proven by a secret shared with the backend
 * (X-Samwab-Proxy-Secret). Set it with `npx wrangler secret put SAMWAB_PROXY_SECRET`; never
 * commit it, log it or put it in a VITE_ variable. Without it, nothing breaks.
 */

const API_ORIGIN = 'https://samwab-luxury-backnd.onrender.com'
const API_PREFIXES = ['/api/', '/_allauth/']

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
  /** Shared with the backend (its DJANGO_PROXY_SECRET). A Wrangler secret, never in the code. */
  SAMWAB_PROXY_SECRET?: string
}

function isApiPath(pathname: string): boolean {
  return API_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

async function forwardToApi(request: Request, env: Env): Promise<Response> {
  const incoming = new URL(request.url)
  const target = new URL(incoming.pathname + incoming.search, API_ORIGIN)

  const headers = new Headers(request.headers)
  // Never pass on a client's own claim to these; only the Worker sets them.
  headers.delete('X-Samwab-Client-IP')
  headers.delete('X-Samwab-Proxy-Secret')
  if (env.SAMWAB_PROXY_SECRET) {
    headers.set('X-Samwab-Client-IP', request.headers.get('CF-Connecting-IP') ?? '')
    headers.set('X-Samwab-Proxy-Secret', env.SAMWAB_PROXY_SECRET)
  }

  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
    // Hand redirects back to the browser rather than following them here.
    redirect: 'manual',
  })

  // Re-wrap so the headers can be adjusted; Set-Cookie headers pass through untouched.
  const response = new Response(upstream.body, upstream)
  response.headers.set('Cache-Control', 'no-store')
  return response
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (isApiPath(pathname)) return forwardToApi(request, env)
    return env.ASSETS.fetch(request)
  },
}
