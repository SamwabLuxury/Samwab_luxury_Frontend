import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import type { MediaAsset, MediaTone } from './mediaAsset'

const toneClasses: Record<MediaTone, string> = {
  terracotta: 'bg-tone-terracotta',
  stone: 'bg-tone-stone',
  mist: 'bg-tone-mist',
  wood: 'bg-tone-wood',
  wine: 'bg-tone-wine',
  mustard: 'bg-tone-mustard',
  slate: 'bg-tone-slate',
  espresso: 'bg-espresso',
}

interface MediaProps {
  asset: MediaAsset
  className?: string | undefined
  imageClassName?: string | undefined
  /** Above-the-fold images should load eagerly. */
  priority?: boolean
  /**
   * How wide the image shows, for choosing among its sizes (the HTML `sizes` attribute). Lazy
   * images measure themselves where the browser can ("auto"); this is the fallback.
   */
  sizes?: string
}

const DEFAULT_SIZES = '(min-width: 1024px) 50vw, 100vw'

/**
 * Image slot that always holds its layout. If the file is missing it falls back to the
 * asset's tone, so the page stays composed while photography is being added.
 */
export function Media({
  asset,
  className,
  imageClassName,
  priority = false,
  sizes = DEFAULT_SIZES,
}: MediaProps) {
  const [failed, setFailed] = useState(false)
  const hasVersions = Boolean(asset.srcSet || asset.sources?.length)
  // "auto" lets a lazy image use its own laid-out width; eager images can't, so they use `sizes`.
  const pick = priority ? sizes : `auto, ${sizes}`

  return (
    <div
      className={cn('relative overflow-hidden', toneClasses[asset.tone], className)}
      {...(!asset.src && asset.alt ? { role: 'img', 'aria-label': asset.alt } : {})}
    >
      {/* A piece with no photo yet keeps its tone rather than asking for an empty address. */}
      {!failed && asset.src && (
        <picture>
          {asset.sources?.map((source) => (
            <source key={source.type} type={source.type} srcSet={source.srcSet} sizes={pick} />
          ))}
          <img
            src={asset.src}
            {...(asset.srcSet ? { srcSet: asset.srcSet } : {})}
            {...(hasVersions ? { sizes: pick } : {})}
            alt={asset.alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailed(true)}
            className={cn('absolute inset-0 size-full object-cover', imageClassName)}
          />
        </picture>
      )}
    </div>
  )
}
