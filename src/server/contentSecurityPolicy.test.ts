// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { contentSecurityPolicy } from './contentSecurityPolicy'

const directives = (policy: string) =>
  Object.fromEntries(
    policy.split('; ').map((part) => {
      const [name, ...values] = part.split(' ')
      return [name, values]
    }),
  )

describe('the Content Security Policy (F39)', () => {
  it('allows only this site, Stripe, Cloudinary photos and Google Fonts', () => {
    const csp = directives(contentSecurityPolicy(false))
    expect(csp['default-src']).toEqual(["'self'"])
    expect(csp['script-src']).toEqual([
      "'self'",
      "'unsafe-inline'",
      'https://js.stripe.com',
      'https://*.js.stripe.com',
    ])
    expect(csp['frame-src']).toContain('https://hooks.stripe.com') // 3D Secure
    expect(csp['connect-src']).toEqual([
      "'self'",
      'https://api.stripe.com',
      'https://link.com',
      'https://*.link.com',
    ])
    expect(csp['img-src']).toContain('https://res.cloudinary.com')
    expect(csp['img-src']).toContain('blob:') // a photo's preview before upload
    expect(csp['style-src']).toContain('https://fonts.googleapis.com')
    expect(csp['font-src']).toContain('https://fonts.gstatic.com')
    expect(csp['object-src']).toEqual(["'none'"])
    expect(csp['frame-ancestors']).toEqual(["'none'"])
    expect(csp['report-uri']).toEqual(['/csp-report'])
  })

  it("adds 'unsafe-eval' only while developing, for Next's hot reload", () => {
    expect(directives(contentSecurityPolicy(true))['script-src']).toContain("'unsafe-eval'")
    expect(directives(contentSecurityPolicy(false))['script-src']).not.toContain("'unsafe-eval'")
  })
})
