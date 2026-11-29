import { describe, expect, it } from 'vitest'
import { HOME_PLACE, heroCities } from '../data/hero.content'
import { alongRoute, angleBetween, fromMap, nearestPlace, toMap, toVector } from './world'

describe('world', () => {
  it('finds the nearest place, across the date line too', () => {
    expect(nearestPlace(heroCities, 9, 7)?.name).toBe('Lagos')
    expect(nearestPlace(heroCities, 35, -179)?.name).toBe('Tokyo')
    expect(nearestPlace([], 0, 0)).toBeUndefined()
  })

  it('turns map positions back into places', () => {
    const { x, y } = toMap(HOME_PLACE.latitude, HOME_PLACE.longitude)
    const back = fromMap(x, y)
    expect(back.latitude).toBeCloseTo(HOME_PLACE.latitude)
    expect(back.longitude).toBeCloseTo(HOME_PLACE.longitude)
  })

  it('follows the shortest route from end to end', () => {
    const a = toVector(40, -89)
    const b = toVector(6.5, 3.4)
    expect(angleBetween(alongRoute(a, b, 0), a)).toBeCloseTo(0)
    expect(angleBetween(alongRoute(a, b, 1), b)).toBeCloseTo(0)
    const middle = alongRoute(a, b, 0.5)
    expect(angleBetween(a, middle)).toBeCloseTo(angleBetween(middle, b))
  })
})
