import { afterEach, describe, expect, it, vi } from 'vitest'
import { flash, shutterFeedback } from './shutter'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the shutter (F20d)', () => {
  it('buzzes where the phone allows it, and never stops the photo when it can’t', () => {
    const vibrate = vi.fn(() => true)
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
    expect(() => shutterFeedback()).not.toThrow() // jsdom has no sound: still fine
    expect(vibrate).toHaveBeenCalledWith(35)

    Object.defineProperty(navigator, 'vibrate', {
      value: () => {
        throw new Error('not allowed')
      },
      configurable: true,
    })
    expect(() => shutterFeedback()).not.toThrow() // an iPhone: no vibration for websites
  })

  it('flashes the screen, gently when she asked for less motion', () => {
    const animate = vi.fn()
    const element = { animate } as unknown as HTMLElement
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }))
    flash(element)
    expect(animate).toHaveBeenLastCalledWith([{ opacity: 0.85 }, { opacity: 0 }], {
      duration: 260,
      easing: 'ease-out',
    })

    vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query }))
    flash(element)
    expect(animate).toHaveBeenLastCalledWith([{ opacity: 0.35 }, { opacity: 0 }], {
      duration: 120,
      easing: 'ease-out',
    })
    expect(() => flash(null)).not.toThrow()
  })
})
