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
}

/**
 * Image slot that always holds its layout. If the file is missing it falls back to the
 * asset's tone, so the page stays composed while photography is being added.
 */
export function Media({ asset, className, imageClassName, priority = false }: MediaProps) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={cn('relative overflow-hidden', toneClasses[asset.tone], className)}
      {...(!asset.src && asset.alt ? { role: 'img', 'aria-label': asset.alt } : {})}
    >
      {/* A piece with no photo yet keeps its tone rather than asking for an empty address. */}
      {!failed && asset.src && (
        <img
          src={asset.src}
          alt={asset.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn('absolute inset-0 size-full object-cover', imageClassName)}
        />
      )}
    </div>
  )
}
