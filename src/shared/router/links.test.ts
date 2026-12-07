import { describe, expect, it } from 'vitest'
import { isActivePath, isExternal, resolveTo } from './links'

const at = (pathname: string, search = '') => ({
  pathname,
  search,
  hash: '',
  state: null,
  key: 'k',
})

describe('isActivePath', () => {
  it('matches the page itself and the pages below it', () => {
    expect(isActivePath('/shop', '/shop')).toBe(true)
    expect(isActivePath('/my-vault/kelly', '/my-vault')).toBe(true)
  })

  it('does not match a page that merely starts with the same letters', () => {
    expect(isActivePath('/shopping', '/shop')).toBe(false)
  })

  it('matches only the exact page with `end`, and the home page only on itself', () => {
    expect(isActivePath('/my-vault/kelly', '/my-vault', true)).toBe(false)
    expect(isActivePath('/shop', '/')).toBe(false)
    expect(isActivePath('/', '/')).toBe(true)
  })

  it('ignores the query string and trailing slashes', () => {
    expect(isActivePath('/bag/', '/bag?from=menu')).toBe(true)
  })
})

describe('resolveTo', () => {
  it('keeps the current page for a query or a hash, as a browser would', () => {
    expect(resolveTo('?concierge=open', at('/piece/x'))).toBe('/piece/x?concierge=open')
    expect(resolveTo('#marks', at('/piece/x', '?a=1'))).toBe('/piece/x?a=1#marks')
    expect(resolveTo('/shop', at('/piece/x'))).toBe('/shop')
  })
})

describe('isExternal', () => {
  it('tells other sites and schemes from the site’s own pages', () => {
    expect(isExternal('https://wa.me/123')).toBe(true)
    expect(isExternal('mailto:hello@samwabluxury.com')).toBe(true)
    expect(isExternal('//cdn.example.com/x')).toBe(true)
    expect(isExternal('/shop')).toBe(false)
  })
})
