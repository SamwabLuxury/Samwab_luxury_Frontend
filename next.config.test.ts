// @vitest-environment node
import { describe, expect, it } from 'vitest'
import config from './next.config'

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

  it('sends the old sell flow addresses to the new one', async () => {
    const moved = await config.redirects!()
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
})
