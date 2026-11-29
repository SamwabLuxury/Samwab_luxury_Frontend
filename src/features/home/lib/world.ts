import { landDots } from '../data/landDots'

export interface Place {
  name: string
  latitude: number
  longitude: number
}

export type Vector = readonly [number, number, number]

const RADIANS = Math.PI / 180

/** A place as a point on a unit sphere. */
export function toVector(latitude: number, longitude: number): Vector {
  const lat = latitude * RADIANS
  const lon = longitude * RADIANS
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]
}

/** The angle between two points on the sphere, in radians. */
export function angleBetween(a: Vector, b: Vector): number {
  return Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
}

/** A point part of the way along the shortest route between two others. */
export function alongRoute(a: Vector, b: Vector, part: number): Vector {
  const angle = angleBetween(a, b)
  if (angle < 1e-6) return a
  const from = Math.sin((1 - part) * angle) / Math.sin(angle)
  const to = Math.sin(part * angle) / Math.sin(angle)
  return [a[0] * from + b[0] * to, a[1] * from + b[1] * to, a[2] * from + b[2] * to]
}

/** The place nearest to a point. */
export function nearestPlace<T extends Place>(
  places: readonly T[],
  latitude: number,
  longitude: number,
): T | undefined {
  const here = toVector(latitude, longitude)
  const distance = (place: T) => angleBetween(here, toVector(place.latitude, place.longitude))
  return places.reduce<T | undefined>(
    (best, place) => (!best || distance(place) < distance(best) ? place : best),
    undefined,
  )
}

/** The flat map's drawing area: 1,000 wide, without the poles. */
export const MAP = { width: 1000, height: 400, top: 78 } as const

export function toMap(latitude: number, longitude: number): { x: number; y: number } {
  return {
    x: ((longitude + 180) / 360) * MAP.width,
    y: ((MAP.top - latitude) / 360) * MAP.width + 12,
  }
}

export function fromMap(x: number, y: number): { latitude: number; longitude: number } {
  return {
    latitude: MAP.top - ((y - 12) / MAP.width) * 360,
    longitude: (x / MAP.width) * 360 - 180,
  }
}

/** Every land dot of the flat map as one path: draw it with round line caps. */
export const landPath = landDots
  .map(([latitude, longitude]) => {
    const { x, y } = toMap(latitude, longitude)
    return `M${x.toFixed(1)} ${y.toFixed(1)}h0`
  })
  .join('')

/** A route on the flat map, arched upwards. */
export function mapRoute(from: Place, to: Place): string {
  const a = toMap(from.latitude, from.longitude)
  const b = toMap(to.latitude, to.longitude)
  const lift = Math.min(a.y, b.y) - 20 - Math.abs(a.x - b.x) * 0.12
  return `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${Math.max(-40, lift)} ${b.x} ${b.y}`
}
