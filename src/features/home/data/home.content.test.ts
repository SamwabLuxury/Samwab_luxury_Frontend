import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { promisePillars } from './home.content'

describe('Our promise artwork (F28)', () => {
  it('shows the hourglass for promise III', () => {
    expect(promisePillars[2]?.image.src).toBe('/images/home/promise-hourglass.jpg')
    expect(promisePillars[2]?.artwork).toBe(true) // shown whole, not cropped
    for (const end of ['.jpg', '-800.avif', '-800.webp', '-1600.avif', '-1600.webp'])
      expect(existsSync(`public/images/home/promise-hourglass${end}`)).toBe(true)
  })
})
