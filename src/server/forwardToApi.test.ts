// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { forwardToApi } from './forwardToApi'

const API = 'https://samwab-luxury-backnd.onrender.com'

function backendAnswer(init: ResponseInit & { cookies?: string[] } = {}) {
  const headers = new Headers(init.headers)
  for (const cookie of init.cookies ?? []) headers.append('set-cookie', cookie)
  return new Response('{"ok":true}', { status: init.status ?? 200, headers })
}

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchMock = vi.fn(async () => backendAnswer())
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('SAMWAB_API_ORIGIN', API)
  vi.stubEnv('NODE_ENV', 'production')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

const sentRequest = () => {
  const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit]
  return { url: url.toString(), init, headers: new Headers(init.headers) }
}

describe('forwardToApi', () => {
  it('sends the same path, query, method and body to the backend', async () => {
    const request = new Request('https://samwabluxury.com/api/v1/orders/?page=2', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: 'sessionid=abc; csrftoken=t' },
      body: '{"items":[1]}',
    })
    await forwardToApi(request)

    const sent = sentRequest()
    expect(sent.url).toBe(`${API}/api/v1/orders/?page=2`)
    expect(sent.init.method).toBe('POST')
    expect(new TextDecoder().decode(sent.init.body as ArrayBuffer)).toBe('{"items":[1]}')
    expect(sent.headers.get('cookie')).toBe('sessionid=abc; csrftoken=t')
    expect(sent.init.redirect).toBe('manual')
  })

  it('never passes on a visitor’s own claim to be the proxy', async () => {
    await forwardToApi(
      new Request('https://samwabluxury.com/api/v1/me/', {
        headers: { 'x-samwab-client-ip': '6.6.6.6', 'x-samwab-proxy-secret': 'guess' },
      }),
    )
    const { headers } = sentRequest()
    expect(headers.get('x-samwab-client-ip')).toBeNull()
    expect(headers.get('x-samwab-proxy-secret')).toBeNull()
  })

  it('tells the backend the visitor’s address, proven by the shared secret', async () => {
    vi.stubEnv('SAMWAB_PROXY_SECRET', 'shared-test-value') // made up
    await forwardToApi(
      new Request('https://samwabluxury.com/api/v1/me/', {
        headers: { 'cf-connecting-ip': '203.0.113.7' },
      }),
    )
    const { headers } = sentRequest()
    expect(headers.get('x-samwab-client-ip')).toBe('203.0.113.7')
    expect(headers.get('x-samwab-proxy-secret')).toBe('shared-test-value')
  })

  it('hands back every cookie and never lets the answer be cached', async () => {
    fetchMock.mockResolvedValueOnce(
      backendAnswer({
        headers: { 'content-encoding': 'gzip', 'cache-control': 'max-age=60' },
        cookies: ['sessionid=new; Path=/; HttpOnly', 'csrftoken=t2; Path=/'],
      }),
    )
    const response = await forwardToApi(
      new Request('https://samwabluxury.com/_allauth/browser/v1/auth/login'),
    )

    expect(response.headers.getSetCookie()).toEqual([
      'sessionid=new; Path=/; HttpOnly',
      'csrftoken=t2; Path=/',
    ])
    expect(response.headers.get('cache-control')).toBe('no-store')
    // The body is already decoded here; the platform encodes it again.
    expect(response.headers.get('content-encoding')).toBeNull()
  })

  it('keeps the backend’s cache rule for a public read (backend E37)', async () => {
    fetchMock.mockResolvedValueOnce(
      backendAnswer({
        headers: { 'cache-control': 'public, max-age=30, stale-while-revalidate=60' },
      }),
    )
    const response = await forwardToApi(new Request('https://samwabluxury.com/api/v1/listings/'))
    expect(response.headers.get('cache-control')).toBe(
      'public, max-age=30, stale-while-revalidate=60',
    )
  })

  it('keeps a private answer private', async () => {
    fetchMock.mockResolvedValueOnce(
      backendAnswer({ headers: { 'cache-control': 'private, no-cache' } }),
    )
    const response = await forwardToApi(new Request('https://samwabluxury.com/api/v1/drops/3/'))
    expect(response.headers.get('cache-control')).toBe('private, no-cache')
  })

  it('never keeps an answer the backend says nothing about', async () => {
    fetchMock.mockResolvedValueOnce(backendAnswer({}))
    const response = await forwardToApi(new Request('https://samwabluxury.com/api/v1/me/'))
    expect(response.headers.get('cache-control')).toBe('no-store')
  })

  it('never keeps the answer to a change or an error', async () => {
    fetchMock.mockResolvedValueOnce(
      backendAnswer({ headers: { 'cache-control': 'public, max-age=30' } }),
    )
    const posted = await forwardToApi(
      new Request('https://samwabluxury.com/api/v1/listings/', { method: 'POST', body: '{}' }),
    )
    expect(posted.headers.get('cache-control')).toBe('no-store')

    fetchMock.mockResolvedValueOnce(
      new Response('{}', { status: 404, headers: { 'cache-control': 'public, max-age=30' } }),
    )
    const missing = await forwardToApi(new Request('https://samwabluxury.com/api/v1/x/'))
    expect(missing.headers.get('cache-control')).toBe('no-store')
  })

  it('hands redirects back to the browser', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(null, { status: 302, headers: { location: '/admin/login/' } }),
    )
    const response = await forwardToApi(new Request('https://samwabluxury.com/api/v1/x/'))
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe('/admin/login/')
  })

  it('answers in the API’s own error shape when the backend cannot be reached', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'))
    const response = await forwardToApi(new Request('https://samwabluxury.com/api/v1/listings/'))
    expect(response.status).toBe(502)
    expect(await response.json()).toMatchObject({ code: 'service_unavailable' })
  })

  it('on localhost, presents the backend’s own origin and keeps cookies on this site', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    fetchMock.mockResolvedValueOnce(
      backendAnswer({ cookies: ['csrftoken=t; Domain=samwab-luxury-backnd.onrender.com; Path=/'] }),
    )
    const response = await forwardToApi(
      new Request('http://localhost:3000/api/v1/orders/', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', referer: 'http://localhost:3000/checkout' },
        body: '{}',
      }),
    )
    const { headers } = sentRequest()
    expect(headers.get('origin')).toBe(API)
    expect(headers.get('referer')).toBe(`${API}/checkout`)
    expect(response.headers.getSetCookie()).toEqual(['csrftoken=t; Path=/'])
  })
})
