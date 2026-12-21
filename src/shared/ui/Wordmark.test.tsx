import { render, screen } from '@testing-library/react'
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import manifest from '@/app/manifest'
import { siteMetadata } from '@/seo/site'
import { Monogram, Wordmark } from './Wordmark'

describe('the designer’s logo (F27)', () => {
  it('draws the wordmark, named Samwab for screen readers', () => {
    render(<Wordmark className="text-lg" />)
    const logo = screen.getByRole('img', { name: 'Samwab' })
    expect(logo.querySelector('path')?.getAttribute('d')).toMatch(/^M150\.292 102\.54/)
    expect(logo).toHaveAttribute('fill', 'currentColor')
  })

  it('draws the S hallmark, hidden from screen readers', () => {
    const { container } = render(<Monogram size="xs" />)
    const mark = container.querySelector('svg')
    expect(mark).toHaveAttribute('aria-hidden')
    expect(mark?.querySelectorAll('path')).toHaveLength(3)
  })

  it('uses the hallmark for the tab and home-screen icons, not the Vite logo', () => {
    expect(siteMetadata.icons).toEqual({
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
      ],
      apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
    })
    for (const file of [
      'favicon.ico',
      'favicon.svg',
      'apple-touch-icon.png',
      'icon-192.png',
      'icon-512.png',
    ])
      expect(existsSync(`public/${file}`)).toBe(true)
    const favicon = readFileSync('public/favicon.svg', 'utf8')
    expect(favicon).not.toContain('#863bff') // Vite's purple
    expect(favicon).toContain('prefers-color-scheme:dark')
    expect(existsSync('public/icons.svg')).toBe(false)
    expect(manifest().icons?.map((icon) => icon.src)).toEqual(['/icon-192.png', '/icon-512.png'])
  })
})

describe('the brand kit (F28)', () => {
  it('uses the kit’s Bone and Gilt, and a Gilt Deep that small text can use', () => {
    const css = readFileSync('src/shell/styles/globals.css', 'utf8')
    expect(css).toContain('--color-cream: #f7f2ea;')
    expect(css).toContain('--color-gold: #b08a4e;')
    expect(css).toContain('--color-gold-deep: #7d602f;')
  })
})

describe('the logo for emails (E61, F29)', () => {
  it('is served by the site as a PNG, three times the size emails show it', () => {
    const png = readFileSync('public/brand/samwab-logo-horizontal-ink.png')
    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([516, 111]) // shown at 172 × 37
  })
})
