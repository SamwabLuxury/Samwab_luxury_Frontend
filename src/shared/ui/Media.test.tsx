import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Media } from './Media'
import { imageAsset } from './mediaAsset'

describe('Media', () => {
  it('offers the site’s own photos as AVIF and WebP, with the original as the fallback', () => {
    const { container } = render(
      <Media asset={imageAsset('home/kelly.jpg', 'A Kelly', 'stone')} sizes="50vw" />,
    )
    const sources = [...container.querySelectorAll('source')]
    expect(sources.map((source) => source.getAttribute('type'))).toEqual([
      'image/avif',
      'image/webp',
    ])
    expect(sources[0]?.getAttribute('srcset')).toBe(
      '/images/home/kelly-800.avif 800w, /images/home/kelly-1600.avif 1600w',
    )
    // Lazy photos measure their own width where the browser can; `sizes` is the fallback.
    expect(sources[0]?.getAttribute('sizes')).toBe('auto, 50vw')
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/images/home/kelly.jpg')
  })

  it('lets the browser pick a piece photo’s size from its srcset', () => {
    const { container } = render(
      <Media
        priority
        asset={{
          src: 'thumb.jpg',
          srcSet: 'thumb.jpg 400w, medium.jpg 1200w',
          alt: 'A bag',
          tone: 'stone',
        }}
      />,
    )
    const img = container.querySelector('img')
    expect(img?.getAttribute('srcset')).toBe('thumb.jpg 400w, medium.jpg 1200w')
    // Eager images can't measure themselves before loading.
    expect(img?.getAttribute('sizes')).toBe('(min-width: 1024px) 50vw, 100vw')
    expect(img?.getAttribute('loading')).toBe('eager')
  })

  it('keeps the slot’s colour and asks for no address when a piece has no photo yet', () => {
    const { container } = render(<Media asset={{ src: '', alt: 'No photo yet', tone: 'stone' }} />)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('[role="img"]')).toHaveAttribute('aria-label', 'No photo yet')
  })
})
