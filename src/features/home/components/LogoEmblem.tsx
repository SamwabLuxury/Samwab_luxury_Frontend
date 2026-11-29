import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { useRollingRing } from '../hooks/useRollingRing'

const layer = 'pointer-events-none absolute inset-0 size-full select-none'
/** How far the emblem leans towards the pointer, in degrees. */
const TILT = 12

interface LogoEmblemProps {
  still: boolean
  /** What the ring frames; without it, the SLW monogram. */
  stage?: ReactNode
  /** The ring rolls once whenever this changes. */
  rollKey: string
  className?: string
}

/**
 * The Samwab Luxury mark in layers: the ring rolls around the SLW monogram, or around whatever the
 * scene puts in it. Click or drag the ring to roll it; the emblem leans towards the pointer.
 */
export function LogoEmblem({ still, stage, rollKey, className }: LogoEmblemProps) {
  const tiltRef = useRef<HTMLDivElement>(null)
  const { ringRef, roll, dragHandlers } = useRollingRing(still)

  // The first roll is the entrance; later ones mark a change of scene.
  const rolledFor = useRef(rollKey)
  useEffect(() => {
    if (rolledFor.current === rollKey) return
    rolledFor.current = rollKey
    roll()
  }, [rollKey, roll])

  function lean(event: PointerEvent<HTMLElement>) {
    if (still || event.pointerType === 'touch' || !tiltRef.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    tiltRef.current.style.transform = `perspective(900px) rotateY(${x * TILT}deg) rotateX(${-y * TILT}deg)`
  }

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div
        className="relative aspect-square w-full"
        onPointerMove={lean}
        onPointerLeave={() => {
          if (tiltRef.current) tiltRef.current.style.transform = ''
        }}
      >
        <div ref={tiltRef} className="absolute inset-0 transition-transform duration-300 ease-out">
          <span
            aria-hidden
            className="logo-glow pointer-events-none absolute inset-[12%] rounded-full"
          />
          {/* Under the stage, so its centre stays clickable and only the ring drags. */}
          <button
            type="button"
            aria-label="Roll the Samwab Luxury emblem"
            // Keyboard "clicks" have no pointer; mouse and touch are handled by the ring itself.
            onClick={(event) => {
              if (event.detail === 0) roll()
            }}
            {...dragHandlers}
            className="absolute inset-0 cursor-grab rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold active:cursor-grabbing"
          />
          {stage ? (
            <div
              key={rollKey}
              className="stage-in absolute inset-[14.5%] overflow-hidden rounded-full"
            >
              {stage}
            </div>
          ) : (
            <div className="stage-in pointer-events-none absolute inset-0">
              <img src="/images/brand/monogram.webp" alt="" draggable={false} className={layer} />
              <span aria-hidden className={cn(layer, !still && 'logo-shine')} />
            </div>
          )}
          <div ref={ringRef} className="pointer-events-none absolute inset-0 will-change-transform">
            <img src="/images/brand/ring.webp" alt="" draggable={false} className={layer} />
          </div>
        </div>
      </div>
      <img
        src="/images/brand/name.webp"
        alt="Samwab Luxury, vintage bags and accessories"
        width={1056}
        height={221}
        draggable={false}
        className="mt-2 w-[88%] select-none"
      />
    </div>
  )
}
