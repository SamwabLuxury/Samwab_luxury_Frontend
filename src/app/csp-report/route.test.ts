// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'

afterEach(() => vi.restoreAllMocks())

describe('POST /csp-report', () => {
  it('logs to the Worker logs even though Next passes the route context second', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const request = new Request('https://samwabluxury.com/csp-report', {
      method: 'POST',
      body: JSON.stringify({
        'csp-report': { 'effective-directive': 'img-src', 'blocked-uri': 'inline' },
      }),
    })

    const answer = await (POST as (request: Request, context: unknown) => Promise<Response>)(
      request,
      { params: Promise.resolve({}) },
    )

    expect(answer.status).toBe(204)
    expect(warn).toHaveBeenCalledWith(
      'csp-report {"page":"","directive":"img-src","blocked":"inline"}',
    )
  })
})
