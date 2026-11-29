/** Content for the scenes of the home hero. */
import { imageAsset } from '@/shared/ui'
import type { Place } from '../lib/world'

export type HeroSceneId = 'drop' | 'pieces' | 'authenticated' | 'worldwide' | 'returns'

export const heroScenes: readonly { id: HeroSceneId; label: string }[] = [
  { id: 'drop', label: 'The drop' },
  { id: 'pieces', label: 'Featured pieces' },
  { id: 'authenticated', label: 'Authenticated' },
  { id: 'worldwide', label: 'Worldwide' },
  { id: 'returns', label: '24-hour returns' },
]

/** Where couriers collect. The state's centre: the exact address is only sent to buyers. */
export const HOME_PLACE: Place = { name: 'Illinois', latitude: 40, longitude: -89 }

/** Examples to try on the globe; couriers deliver anywhere. */
export const heroCities = [
  { name: 'Lagos', latitude: 6.5, longitude: 3.4 },
  { name: 'London', latitude: 51.5, longitude: -0.1 },
  { name: 'Dubai', latitude: 25.2, longitude: 55.3 },
  { name: 'Johannesburg', latitude: -26.2, longitude: 28 },
  { name: 'Mumbai', latitude: 19.1, longitude: 72.9 },
  { name: 'Singapore', latitude: 1.35, longitude: 103.8 },
  { name: 'Tokyo', latitude: 35.7, longitude: 139.7 },
  { name: 'Sydney', latitude: -33.9, longitude: 151.2 },
  { name: 'São Paulo', latitude: -23.5, longitude: -46.6 },
  { name: 'Toronto', latitude: 43.7, longitude: -79.4 },
] as const satisfies readonly Place[]

/** A piece photographed with its LegitApp tag. */
export const inspectPhoto = imageAsset(
  'products/cabata-nano-teal.webp',
  'A teal Cabata tote with its LegitApp authentication tag',
  'mist',
)

/** How long a buyer has to return a piece, from delivery. */
export const RETURN_HOURS = 24
