// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { readViolations, receiveCspReport, redactUrl } from './cspReport'

const post = (body: string, headers: Record<string, string> = {}) =>
  new Request('https://samwabluxury.com/csp-report', { method: 'POST', body, headers })

describe('/csp-report (F39)', () => {
  it('logs the older report-uri shape in one short line', async () => {
    const lines: string[] = []
    const report = {
      'csp-report': {
        'document-uri': 'https://samwabluxury.com/piece/01a2ad9ce2bb72f89cd19d1b27046e45?ref=mail',
        'effective-directive': 'script-src-elem',
        'blocked-uri': 'https://evil.example/x.js?token=abc',
      },
    }

    const answer = await receiveCspReport(post(JSON.stringify(report)), (line) => lines.push(line))

    expect(answer.status).toBe(204)
    expect(lines).toEqual([
      'csp-report {"page":"https://samwabluxury.com/piece/:id","directive":"script-src-elem","blocked":"https://evil.example/x.js"}',
    ])
  })

  it('reads the Reporting API list and skips other report types', () => {
    const found = readViolations([
      { type: 'deprecation', body: { id: 'x' } },
      {
        type: 'csp-violation',
        body: {
          documentURL: 'https://samwabluxury.com/sell/camera/Zt4kq8mW2pXcV9rB7nLd',
          effectiveDirective: 'img-src',
          blockedURL: 'inline',
        },
      },
    ])
    expect(found).toEqual([
      { page: 'https://samwabluxury.com/sell/camera/:id', directive: 'img-src', blocked: 'inline' },
    ])
  })

  it('never logs a token, an id or a query string', () => {
    expect(redactUrl('https://samwabluxury.com/orders/2612-0042/courier?x=1')).toBe(
      'https://samwabluxury.com/orders/:id/courier',
    )
    expect(redactUrl('data:image/png;base64,AAAA')).toBe('data')
    expect(redactUrl('eval')).toBe('eval')
    expect(redactUrl('not a url/at all')).toBe('')
  })

  it('refuses large bodies and ignores what it cannot read', async () => {
    const lines: string[] = []
    const big = await receiveCspReport(post('x'.repeat(20_000)), (line) => lines.push(line))
    const junk = await receiveCspReport(post('not json'), (line) => lines.push(line))
    const declared = await receiveCspReport(post('{}', { 'content-length': '999999' }))

    expect([big.status, junk.status, declared.status]).toEqual([413, 204, 413])
    expect(lines).toEqual([])
  })

  it('reads at most 20 reports from one request', () => {
    const one = {
      type: 'csp-violation',
      body: { effectiveDirective: 'img-src', blockedURL: 'inline' },
    }
    expect(readViolations(Array.from({ length: 50 }, () => one))).toHaveLength(20)
  })
})
