import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface HorizontalScrollerProps<T> {
  items: readonly T[]
  getKey: (item: T) => string
  renderItem: (item: T) => ReactNode
  /** Width classes for each item, e.g. "w-40 md:w-[220px]". */
  itemClassName?: string
  /** Let the track run past the container's right edge, as in the design. */
  bleedRight?: boolean
  className?: string
}

/** Horizontally scrolling row with a progress rail showing how far along the user is. */
export function HorizontalScroller<T>({
  items,
  getKey,
  renderItem,
  itemClassName = 'w-40 md:w-[220px]',
  bleedRight = true,
  className,
}: HorizontalScrollerProps<T>) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [progress, setProgress] = useState({ size: 1, offset: 0 })

  const measure = useCallback(() => {
    const track = trackRef.current
    if (!track || track.scrollWidth === 0) return
    setProgress({
      size: Math.min(1, track.clientWidth / track.scrollWidth),
      offset: track.scrollLeft / track.scrollWidth,
    })
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  return (
    <div className={className}>
      <ul
        ref={trackRef}
        onScroll={measure}
        className={cn(
          'scrollbar-none flex snap-x gap-3 overflow-x-auto',
          bleedRight && '-mr-4 md:-mr-10 xl:-mr-[108px]',
        )}
      >
        {items.map((item) => (
          <li key={getKey(item)} className={cn('shrink-0 snap-start', itemClassName)}>
            {renderItem(item)}
          </li>
        ))}
      </ul>
      <div aria-hidden className="relative mt-5 h-0.5 bg-line-gold">
        <div
          className="absolute inset-y-0 h-[3px] -translate-y-px bg-espresso motion-safe:transition-[left] motion-safe:duration-150"
          style={{ width: `${progress.size * 100}%`, left: `${progress.offset * 100}%` }}
        />
      </div>
    </div>
  )
}
