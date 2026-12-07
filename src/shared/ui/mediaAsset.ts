export type MediaTone =
  'terracotta' | 'stone' | 'mist' | 'wood' | 'wine' | 'mustard' | 'slate' | 'espresso'

/** Other versions of the same photo, in a newer format, for browsers that can show it. */
export interface MediaSource {
  type: 'image/avif' | 'image/webp'
  /** "url 800w, url 1600w". */
  srcSet: string
}

export interface MediaAsset {
  src: string
  alt: string
  /** Dominant colour shown while the image loads or if the file is missing. */
  tone: MediaTone
  /** The same photo at several widths ("url 400w, url 1200w"), so each screen loads a sharp one. */
  srcSet?: string
  /** AVIF and WebP versions (the site's own photos); `src` stays the fallback. */
  sources?: readonly MediaSource[]
}

/**
 * Widths built for each photo in /public/images by `npm run images` (scripts/optimize-images.mjs):
 * AVIF and WebP, next to the original.
 */
export const STATIC_IMAGE_WIDTHS = [800, 1600] as const

/** Describes an image served from /public/images, with its AVIF and WebP versions. */
export function imageAsset(path: string, alt: string, tone: MediaTone): MediaAsset {
  const base = `/images/${path.replace(/\.[a-z]+$/i, '')}`
  const set = (extension: string) =>
    STATIC_IMAGE_WIDTHS.map((width) => `${base}-${width}.${extension} ${width}w`).join(', ')
  return {
    src: `/images/${path}`,
    alt,
    tone,
    sources: [
      { type: 'image/avif', srcSet: set('avif') },
      { type: 'image/webp', srcSet: set('webp') },
    ],
  }
}
