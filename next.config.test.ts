// @vitest-environment node
import { describe, expect, it } from 'vitest'
import config from './next.config'
import { contentSecurityPolicy } from './src/server/contentSecurityPolicy'

describe('next.config', () => {
  it('passes API addresses on with their trailing slash, as Django needs', () => {
    expect(config.skipTrailingSlashRedirect).toBe(true)
  })

  it('lets only the Samwab camera page use the camera (F20a)', async () => {
    const rules = await config.headers!()
    const policy = (rule: (typeof rules)[number]) =>
      rule.headers.find((header) => header.key === 'Permissions-Policy')?.value
    expect(rules.map((rule) => [rule.source, policy(rule)])).toEqual([
      ['/:path*', 'camera=(), microphone=(), geolocation=()'],
      ['/sell/camera/:token', 'camera=(self), microphone=(), geolocation=()'],
    ])
  })

  it('moves www and plain http to https://samwabluxury.com, keeping the page (F23)', async () => {
    const [www, http, visitor] = await config.redirects!()
    expect(www).toMatchObject({
      source: '/:path*',
      destination: 'https://samwabluxury.com/:path*',
      permanent: true,
    })
    const host = (rule: typeof www) => rule!.has!.find((item) => item.type === 'host')!.value!
    expect(new RegExp(`^${host(www)}$`).test('www.samwabluxury.com')).toBe(true)
    expect(new RegExp(`^${host(www)}$`).test('samwabluxury.com')).toBe(false)
    // http only on our own hosts, so localhost and previews are left alone.
    for (const rule of [http, visitor]) {
      expect(rule!.destination).toBe('https://samwabluxury.com/:path*')
      expect(new RegExp(`^${host(rule)}$`).test('samwabluxury.com')).toBe(true)
      expect(new RegExp(`^${host(rule)}$`).test('localhost')).toBe(false)
    }
    expect(http!.has).toContainEqual({ type: 'header', key: 'x-forwarded-proto', value: 'http' })
    const scheme = visitor!.has!.find((item) => item.type === 'header')!
    expect(new RegExp(scheme.value!).test('{"scheme":"http"}')).toBe(true)
    expect(new RegExp(scheme.value!).test('{"scheme":"https"}')).toBe(false)
  })

  it('sends the old sell flow addresses to the new one', async () => {
    const moved = (await config.redirects!()).slice(3)
    expect(moved.map((rule) => [rule.source, rule.destination])).toEqual([
      ['/sell/piece', '/sell/new'],
      ['/sell/photographs', '/sell/new'],
      ['/sell/condition', '/sell/new'],
      ['/sell/declare', '/sell/new'],
      ['/sell/price', '/sell/new'],
      ['/sell/listed', '/sell'],
    ])
    expect(moved.every((rule) => !rule.permanent)).toBe(true)
  })

  it('sends the Content Security Policy on every page, reported but not enforced yet (F39)', async () => {
    const rules = await config.headers!()
    const everyPage = rules.find((rule) => rule.source === '/:path*')!
    const header = (key: string) => everyPage.headers.find((item) => item.key === key)?.value
    expect(header('Content-Security-Policy-Report-Only')).toBe(contentSecurityPolicy())
    expect(header('Content-Security-Policy')).toBeUndefined()
    expect(header('Reporting-Endpoints')).toBe('csp="/csp-report"')
  })
})
