// @vitest-environment node
import { describe, expect, it } from 'vitest'
import config from './next.config'

describe('next.config', () => {
  it('passes API addresses on with their trailing slash, as Django needs', () => {
    expect(config.skipTrailingSlashRedirect).toBe(true)
  })
})
