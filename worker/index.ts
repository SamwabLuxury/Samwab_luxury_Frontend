/**
 * Cloudflare Worker for samwabluxury.com.
 *
 * The browser only ever talks to this site. Requests for the API (/api/ and /_allauth/) are
 * passed to the Samwab backend unchanged (method, headers, cookies, body), so the login and
 * CSRF cookies stay first-party. Everything else is the built web app from /dist.
 */

const API_ORIGIN = 'https://samwab-luxury-backnd.onrender.com'
const API_PREFIXES = ['/api/', '/_allauth/']

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
}

function isApiPath(pathname: string): boolean {
  return API_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

async function forwardToApi(request: Request): Promise<Response> {
  const incoming = new URL(request.url)
  const target = new URL(incoming.pathname + incoming.search, API_ORIGIN)

  const upstream = await fetch(target, {
    method: request.method,
    headers: request.headers,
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
    if (isApiPath(pathname)) return forwardToApi(request)
    return env.ASSETS.fetch(request)
  },
}
