export type MediaTone =
  'terracotta' | 'stone' | 'mist' | 'wood' | 'wine' | 'mustard' | 'slate' | 'espresso'

export interface MediaAsset {
  src: string
  alt: string
  /** Dominant colour shown while the image loads or if the file is missing. */
  tone: MediaTone
}

/** Describes an image served from /public/images. */
export function imageAsset(path: string, alt: string, tone: MediaTone): MediaAsset {
  return { src: `/images/${path}`, alt, tone }
}
