import { useCallback, useEffect, useRef, type PointerEvent, type RefObject } from 'react'

/** Degrees the ring rolls through when the page opens, before settling upright. */
const ENTRANCE = -720
const STIFFNESS = 14
const DAMPING = 4.6
const MAX_VELOCITY = 1_800

interface RollingRing {
  /** Goes on the element that rolls. */
  ringRef: RefObject<HTMLDivElement | null>
  /** Rolls one full turn. */
  roll: () => void
  /** Dragging turns the ring; letting go lets it coast, then settle upright. */
  dragHandlers: {
    onPointerDown: (event: PointerEvent<HTMLElement>) => void
    onPointerMove: (event: PointerEvent<HTMLElement>) => void
    onPointerUp: (event: PointerEvent<HTMLElement>) => void
    onPointerCancel: (event: PointerEvent<HTMLElement>) => void
  }
}

/**
 * A ring that rolls like a wheel: on arrival, when asked to, and when dragged or flicked.
 * It is a damped spring towards the nearest upright turn, written straight to the element's style
 * so React doesn't render on every frame. `still` stops everything.
 */
export function useRollingRing(still: boolean): RollingRing {
  const ringRef = useRef<HTMLDivElement>(null)
  const motion = useRef({ angle: ENTRANCE, velocity: 0, target: 0, frame: 0, last: 0 })
  const drag = useRef<{ pointer: number; time: number; moved: number } | null>(null)

  const paint = useCallback(() => {
    if (ringRef.current) ringRef.current.style.transform = `rotate(${motion.current.angle}deg)`
  }, [])

  const run = useCallback(() => {
    const m = motion.current
    if (m.frame) return
    m.last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0, (now - m.last) / 1000))
      m.last = now
      m.velocity += ((m.target - m.angle) * STIFFNESS - m.velocity * DAMPING) * dt
      m.angle += m.velocity * dt
      const settled = Math.abs(m.target - m.angle) < 0.05 && Math.abs(m.velocity) < 0.05
      if (settled) {
        m.angle = m.target
        m.velocity = 0
      }
      paint()
      m.frame = settled ? 0 : requestAnimationFrame(step)
    }
    m.frame = requestAnimationFrame(step)
  }, [paint])

  const stop = useCallback(() => {
    cancelAnimationFrame(motion.current.frame)
    motion.current.frame = 0
  }, [])

  const roll = useCallback(() => {
    if (still) return
    motion.current.target += 360
    run()
  }, [run, still])

  useEffect(() => {
    if (still) {
      // Upright and at rest.
      const m = motion.current
      m.target = Math.round(m.angle / 360) * 360
      m.angle = m.target
      m.velocity = 0
      paint()
      return undefined
    }
    run()
    return stop
  }, [still, paint, run, stop])

  /** The pointer's direction from the ring's centre, in degrees. */
  const pointerAngle = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - (box.left + box.width / 2)
    const y = event.clientY - (box.top + box.height / 2)
    return (Math.atan2(y, x) * 180) / Math.PI
  }

  const release = () => {
    const held = drag.current
    if (!held) return
    drag.current = null
    const m = motion.current
    // A click rolls it once; a flick coasts to wherever it was heading, then to upright.
    if (held.moved < 4) {
      m.velocity = 0
      m.target = (Math.round(m.angle / 360) + 1) * 360
    } else {
      m.target = Math.round((m.angle + m.velocity * 0.5) / 360) * 360
    }
    run()
  }

  return {
    ringRef,
    roll,
    dragHandlers: {
      onPointerDown: (event) => {
        if (still || event.button !== 0) return
        // Touch: the page must still scroll, so a tap rolls it (below) rather than dragging.
        if (event.pointerType !== 'touch') event.currentTarget.setPointerCapture?.(event.pointerId)
        stop()
        motion.current.velocity = 0
        drag.current = { pointer: pointerAngle(event), time: event.timeStamp, moved: 0 }
      },
      onPointerMove: (event) => {
        const held = drag.current
        if (!held) return
        const pointer = pointerAngle(event)
        // Shortest way round, so crossing ±180° doesn't jump.
        const delta = ((pointer - held.pointer + 540) % 360) - 180
        const dt = Math.max(1, event.timeStamp - held.time) / 1000
        const m = motion.current
        m.angle += delta
        m.velocity = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, delta / dt))
        drag.current = { pointer, time: event.timeStamp, moved: held.moved + Math.abs(delta) }
        paint()
      },
      onPointerUp: release,
      onPointerCancel: release,
    },
  }
}
