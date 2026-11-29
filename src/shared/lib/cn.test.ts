import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('lets later utilities override earlier ones', () => {
    expect(cn('px-2 text-ink', 'px-4')).toBe('text-ink px-4')
  })

  it('keeps the custom text-micro size alongside a text colour', () => {
    expect(cn('text-micro text-gold')).toBe('text-micro text-gold')
  })
})
