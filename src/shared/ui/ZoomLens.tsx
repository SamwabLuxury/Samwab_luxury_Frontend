import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface ZoomLensProps {
  /** The picture to magnify. It is drawn a second time inside the lens, so framing matches exactly. */
  children: ReactNode
  /** How much the lens magnifies. */
  zoom?: number
  /** Lens diameter in pixels. */
  size?: number
  className?: string
}

interface LensState {
  x: number
  y: number
  width: number
  height: number
}

/**
 * A round magnifier that follows the mouse over a photo, for looking at stitching, hardware and
 * marks up close. Mouse only: on touch screens the photo opens full screen instead.
 */
export function ZoomLens({ children, zoom = 2.5, size = 180, className }: ZoomLensProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [lens, setLens] = useState<LensState | null>(null)

  function follow(event: PointerEvent<HTMLDivElement>) {
    const frame = frameRef.current
    if (event.pointerType !== 'mouse' || !frame) return
    const box = frame.getBoundingClientRect()
    setLens({
      x: event.clientX - box.left,
      y: event.clientY - box.top,
      width: box.width,
      height: box.height,
    })
  }

  const radius = size / 2

  return (
    <div
      ref={frameRef}
      onPointerMove={follow}
      onPointerLeave={() => setLens(null)}
      className={cn('relative', className)}
    >
      {children}
      {lens && (
        <div
          aria-hidden
          data-testid="zoom-lens"
          className="pointer-events-none absolute z-10 overflow-hidden rounded-full border-2 border-white shadow-[0_8px_30px_rgb(0_0_0/0.25)]"
          style={{ width: size, height: size, left: lens.x - radius, top: lens.y - radius }}
        >
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={{
              width: lens.width,
              height: lens.height,
              transform: `translate(${radius - lens.x * zoom}px, ${radius - lens.y * zoom}px) scale(${zoom})`,
            }}
          >
            {children}
          </div>
        </div>
      )}
    </div>
  )
}
