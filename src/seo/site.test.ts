// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { pageMetadata, privateMetadata, siteMetadata } from './site'

const preview = {
  url: '/images/og/samwab.jpg',
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: 'Samwab',
}

describe('link previews (WhatsApp, iMessage, Facebook, LinkedIn)', () => {
  it('give the site preview as a sized JPEG', () => {
    expect(siteMetadata.openGraph?.images).toEqual([preview])
    expect(pageMetadata({ title: 'The vault', path: '/shop' }).openGraph?.images).toEqual([preview])
  })

  it('point the page at its own canonical address', () => {
    const metadata = pageMetadata({ title: 'The vault', path: '/shop' })
    expect(metadata.alternates?.canonical).toBe('/shop')
    expect(metadata.openGraph).toMatchObject({ url: '/shop', title: 'The vault' })
  })

  it('keep members’ pages out of search results', () => {
    expect(privateMetadata('My Vault').robots).toEqual({ index: false, follow: false })
  })
})
