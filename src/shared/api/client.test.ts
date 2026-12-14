import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiRequest, apiUrl } from './client'
import { ApiError } from './errors'
import { fetchUpTo } from './pagination'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
  document.cookie = 'csrftoken=; expires=Thu, 01 Jan 1970 00:00:00 GMT'
})

const lastCall = () => {
  const [url, init] = fetchMock.mock.calls.at(-1) ?? []
  return { url: String(url), headers: new Headers(init?.headers), init }
}

describe('apiUrl', () => {
  it('leaves out empty query values', () => {
    expect(apiUrl('/api/v1/listings/', { brand: 'hermes', q: '', price_max: undefined })).toBe(
      '/api/v1/listings/?brand=hermes',
    )
  })
})

describe('apiRequest', () => {
  it('sends the session cookie and reads JSON', async () => {
    fetchMock.mockResolvedValueOnce(json({ id: 'me' }))
    await expect(apiRequest('/api/v1/me/')).resolves.toEqual({ id: 'me' })
    expect(lastCall().init?.credentials).toBe('include')
  })

  it('sends the CSRF token and idempotency key on changes', async () => {
    document.cookie = 'csrftoken=abc123'
    fetchMock.mockResolvedValueOnce(json({ order: {} }, 201))
    await apiRequest('/api/v1/orders/', { method: 'POST', body: {}, idempotencyKey: 'key-1' })

    const { headers } = lastCall()
    expect(headers.get('X-CSRFToken')).toBe('abc123')
    expect(headers.get('Idempotency-Key')).toBe('key-1')
    expect(headers.get('Content-Type')).toBe('application/json')
  })

  it('fetches a fresh CSRF cookie and retries once after 403 csrf_failed', async () => {
    document.cookie = 'csrftoken=stale'
    fetchMock
      .mockResolvedValueOnce(
        json({ status: 403, code: 'csrf_failed', detail: 'Your session has timed out.' }, 403),
      )
      .mockImplementationOnce(async () => {
        document.cookie = 'csrftoken=fresh'
        return json({ status: 200 })
      })
      .mockResolvedValueOnce(json({ saved_at: 'now' }))

    await expect(apiRequest('/api/v1/me/saved/l-1/', { method: 'PUT' })).resolves.toEqual({
      saved_at: 'now',
    })
    expect(String(fetchMock.mock.calls[1]?.[0])).toBe('/_allauth/browser/v1/config')
    expect(lastCall().headers.get('X-CSRFToken')).toBe('fresh')
  })

  it('sends a FormData upload as it is, with its own multipart type', async () => {
    document.cookie = 'csrftoken=abc'
    fetchMock.mockResolvedValueOnce(json({ code: 'front' }, 201))
    const form = new FormData()
    form.set('slot', 'front')

    await apiRequest('/api/v1/sell/submissions/x/photos/', { method: 'POST', body: form })

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.body).toBe(form)
    expect(new Headers(init.headers).has('Content-Type')).toBe(false)
    expect(new Headers(init.headers).get('X-CSRFToken')).toBe('abc')
  })

  it('says the problem is on our side when a fresh CSRF token is refused too', async () => {
    document.cookie = 'csrftoken=stale'
    const refused = () =>
      json({ status: 403, code: 'csrf_failed', detail: 'Your session has timed out.' }, 403)
    fetchMock
      .mockResolvedValueOnce(refused())
      .mockResolvedValueOnce(json({ status: 200 }))
      .mockResolvedValueOnce(refused())

    const error = await apiRequest('/_allauth/browser/v1/auth/login', {
      method: 'POST',
      body: {},
    }).catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      code: 'csrf_failed',
      message: 'Something went wrong on our side. Please try again in a moment.',
    })
  })

  it('turns problem+json answers into ApiError with field messages', async () => {
    fetchMock.mockResolvedValueOnce(
      json(
        {
          status: 400,
          code: 'validation_error',
          detail: 'Some details need another look.',
          request_id: 'req-1',
          errors: [{ field: 'recipient_name', code: 'blank', message: 'Please fill this in.' }],
        },
        400,
      ),
    )
    const error = await apiRequest('/api/v1/me/addresses/').catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 400,
      code: 'validation_error',
      requestId: 'req-1',
      fieldErrors: { recipient_name: 'Please fill this in.' },
    })
  })

  it('reports an unreachable API as a network error', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(apiRequest('/api/v1/health/')).rejects.toMatchObject({ code: 'network_error' })
  })

  it('resolves 204 answers to undefined', async () => {
    document.cookie = 'csrftoken=abc123'
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
    await expect(apiRequest('/api/v1/me/saved/1/', { method: 'DELETE' })).resolves.toBeUndefined()
  })
})

describe('fetchUpTo', () => {
  it('follows cursors until it has enough', async () => {
    fetchMock
      .mockResolvedValueOnce(
        json({ count: 5, next: '/api/v1/listings/?cursor=c2', previous: null, results: [1, 2] }),
      )
      .mockResolvedValueOnce(
        json({ count: 5, next: '/api/v1/listings/?cursor=c3', previous: null, results: [3, 4] }),
      )

    const page = await fetchUpTo<number>('/api/v1/listings/', { brand: 'hermes' }, 4)

    expect(page).toEqual({ items: [1, 2, 3, 4], count: 5, hasMore: true })
    expect(lastCall().url).toBe('/api/v1/listings/?brand=hermes&cursor=c2&page_size=2')
  })
})
