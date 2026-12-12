import { describe, expect, it } from 'vitest'
import robots from './robots'

/** How Google and Bing read the rules: the longest matching path wins; Allow wins a tie. */
function allowed(path: string): boolean {
  const { rules } = robots()
  const rule = Array.isArray(rules) ? rules[0]! : rules
  const list = (value: string | string[] | undefined) =>
    value === undefined ? [] : Array.isArray(value) ? value : [value]
  const longest = (paths: string[]) =>
    Math.max(
      -1,
      ...paths.filter((prefix) => path.startsWith(prefix)).map((prefix) => prefix.length),
    )
  return longest(list(rule.allow)) >= longest(list(rule.disallow))
}

describe('robots rules', () => {
  it('keep the public pages open, Sell with us included', () => {
    for (const path of [
      '/',
      '/shop',
      '/piece/kelly-28',
      '/verify',
      '/trust/returns',
      '/terms',
      '/sell-with-us',
    ]) {
      expect(allowed(path), path).toBe(true)
    }
  })

  it('keep members’ pages, the selling desk and checkout closed', () => {
    for (const path of [
      '/sell',
      '/sell/new',
      '/my-vault',
      '/checkout',
      '/orders/2611-0042/courier',
      '/api/v1/me/',
    ]) {
      expect(allowed(path), path).toBe(false)
    }
  })
})
