import { useEffect, useRef, type PointerEvent } from 'react'
import { landDots } from '../data/landDots'
import { alongRoute, angleBetween, toVector, type Place, type Vector } from '../lib/world'

interface GlobeProps {
  home: Place
  cities: readonly Place[]
  selected: Place
  still: boolean
}

const TILT = (22 * Math.PI) / 180
const COS_TILT = Math.cos(TILT)
const SIN_TILT = Math.sin(TILT)
/** Radians a second while nobody is turning it. */
const IDLE_SPIN = 0.16
/** How long it faces a chosen city before drifting on. */
const FACE_MS = 5_000
const ROUTE_STEPS = 36
const landVectors = landDots.map(([latitude, longitude]) => toVector(latitude, longitude))

/** The longitude to face so both ends of a route show. */
function facing(a: Vector, b: Vector): number {
  const [x, y] = alongRoute(a, b, 0.5)
  return Math.atan2(y, x)
}

const shortestTurn = (from: number, to: number) =>
  ((((to - from + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI

/** A dotted Earth with routes from home to every city. Drag it to turn it. */
export function Globe({ home, cities, selected, still }: GlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const view = useRef({ turn: 0, target: null as number | null, faceUntil: 0, started: false })
  const drag = useRef<number | null>(null)
  const drawRef = useRef<(now: number) => void>(() => undefined)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined

    const from = toVector(home.latitude, home.longitude)
    const routes = cities.map((city) => {
      const to = toVector(city.latitude, city.longitude)
      return { city, to, angle: angleBetween(from, to), chosen: city.name === selected.name }
    })
    const v = view.current
    const face = facing(from, toVector(selected.latitude, selected.longitude))
    if (still || !v.started) v.turn = face
    v.started = true
    v.target = face
    v.faceUntil = performance.now() + FACE_MS

    const ratio = Math.min(2, window.devicePixelRatio || 1)

    function draw(now: number) {
      if (!canvas || !ctx) return
      const size = canvas.clientWidth
      if (!size) return
      if (canvas.width !== Math.round(size * ratio)) {
        canvas.width = Math.round(size * ratio)
        canvas.height = canvas.width
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, size, size)
      const centre = size / 2
      const radius = size * 0.42
      const cos = Math.cos(v.turn)
      const sin = Math.sin(v.turn)

      /** Screen position, and how near the viewer (negative is behind). */
      const project = ([x, y, z]: Vector, height = 1) => {
        const depth = x * cos + y * sin
        return {
          x: centre + (y * cos - x * sin) * radius * height,
          y: centre - (z * COS_TILT - depth * SIN_TILT) * radius * height,
          near: (depth * COS_TILT + z * SIN_TILT) * height,
        }
      }

      const glow = ctx.createRadialGradient(centre * 0.8, centre * 0.7, 0, centre, centre, radius)
      glow.addColorStop(0, '#4a2a1c')
      glow.addColorStop(1, '#140806')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(centre, centre, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(217,196,160,0.5)'
      ctx.lineWidth = 1
      ctx.stroke()

      const dot = Math.max(0.9, size / 190)
      for (const point of landVectors) {
        const p = project(point)
        if (p.near <= 0) continue
        ctx.fillStyle = `rgba(217,196,160,${0.25 + p.near * 0.65})`
        ctx.fillRect(p.x - dot / 2, p.y - dot / 2, dot, dot)
      }

      const visible = (p: ReturnType<typeof project>) =>
        p.near > 0 || Math.hypot(p.x - centre, p.y - centre) > radius
      // The chosen route is drawn last, over the others.
      for (const route of [...routes].sort((a, b) => Number(a.chosen) - Number(b.chosen))) {
        const height = (part: number) => 1 + Math.sin(part * Math.PI) * 0.16 * route.angle
        const at = (part: number) => project(alongRoute(from, route.to, part), height(part))
        ctx.strokeStyle = route.chosen ? '#fff1c9' : 'rgba(242,223,180,0.45)'
        ctx.lineWidth = route.chosen ? 2.2 : 1
        ctx.beginPath()
        let drawing = false
        for (let step = 0; step <= ROUTE_STEPS; step += 1) {
          const p = at(step / ROUTE_STEPS)
          if (!visible(p)) drawing = false
          else if (drawing) ctx.lineTo(p.x, p.y)
          else {
            ctx.moveTo(p.x, p.y)
            drawing = true
          }
        }
        ctx.stroke()

        const end = project(route.to)
        if (end.near > 0) {
          ctx.fillStyle = '#fff1c9'
          ctx.beginPath()
          ctx.arc(end.x, end.y, route.chosen ? 3.5 : 2, 0, Math.PI * 2)
          ctx.fill()
          if (route.chosen) {
            ctx.font = '600 11px Inter, sans-serif'
            ctx.textAlign = 'center'
            ctx.fillText(route.city.name, end.x, end.y + 15)
          }
        }
        if (!still) {
          const courier = at(((now / 2600) * (1.2 / Math.max(0.5, route.angle)) + route.angle) % 1)
          if (visible(courier)) {
            ctx.fillStyle = '#ffffff'
            ctx.beginPath()
            ctx.arc(courier.x, courier.y, route.chosen ? 2.6 : 1.6, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      const origin = project(from)
      if (origin.near > 0) {
        ctx.fillStyle = '#fff1c9'
        ctx.beginPath()
        ctx.arc(origin.x, origin.y, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.font = '600 11px Inter, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(home.name, origin.x, origin.y - 9)
      }
    }
    drawRef.current = draw

    let frame = 0
    if (still) {
      draw(performance.now())
      const onResize = () => draw(performance.now())
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    }
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      if (drag.current === null) {
        if (v.target !== null && now < v.faceUntil) {
          v.turn += shortestTurn(v.turn, v.target) * Math.min(1, dt * 3)
        } else {
          v.target = null
          v.turn += IDLE_SPIN * dt
        }
      }
      draw(now)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [home, cities, selected, still])

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (drag.current === null) return
    const moved = event.clientX - drag.current
    drag.current = event.clientX
    view.current.turn -= moved / (event.currentTarget.clientWidth * 0.42)
    view.current.target = null
    if (still) drawRef.current(performance.now())
  }
  const release = () => {
    drag.current = null
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`A globe with routes from ${home.name} to ${cities.length} cities around the world, ${selected.name} highlighted`}
      // Up and down still scrolls the page on touch; sideways turns the globe.
      className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture?.(event.pointerId)
        drag.current = event.clientX
      }}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
    />
  )
}
