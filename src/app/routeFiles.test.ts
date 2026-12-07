// @vitest-environment node
import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'
import { routes } from '@/shared/config'
import { testRoutes } from '@/test/testRoutes'

const APP = join(process.cwd(), 'src', 'app')

/** Every address src/app serves, as a route pattern: "(site)/piece/[pieceId]" → "/piece/:pieceId". */
function appAddresses(): string[] {
  const found: string[] = []
  const walk = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.name === 'page.tsx') {
        const segments = relative(APP, directory)
          .split(sep)
          .filter((segment) => segment && !segment.startsWith('('))
          .map((segment) => segment.replace(/^\[(.+)\]$/, ':$1'))
        found.push(`/${segments.join('/')}`)
      }
    }
  }
  walk(APP)
  return found.sort()
}

describe('src/app and the route tests', () => {
  it('serve exactly the same addresses, so the tests cover the site as it is built', () => {
    const tested = testRoutes.map((route) => route.path).sort()
    expect(appAddresses()).toEqual(tested)
  })

  it('give every address in the routes table a page', () => {
    const served = new Set(appAddresses())
    const pages = Object.values(routes).filter((path) => path.startsWith('/'))
    expect(pages.filter((path) => !served.has(path))).toEqual([])
  })
})
