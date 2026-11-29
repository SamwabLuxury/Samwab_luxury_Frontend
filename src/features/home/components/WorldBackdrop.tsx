import { cn } from '@/shared/lib/cn'
import { landPath, MAP, mapRoute, toMap, type Place } from '../lib/world'

interface WorldBackdropProps {
  home: Place
  cities: readonly Place[]
  selected: Place
  visible: boolean
  still: boolean
}

/** The flat world map behind the hero, with a route from home to every city. Decorative. */
export function WorldBackdrop({ home, cities, selected, visible, still }: WorldBackdropProps) {
  const origin = toMap(home.latitude, home.longitude)
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${MAP.width} ${MAP.height}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn(
        // Faint behind the words on the left, brighter towards the globe.
        'pointer-events-none absolute inset-0 -z-10 size-full mask-[linear-gradient(to_right,rgb(0_0_0/0.35)_35%,black_60%)] transition-opacity duration-1000',
        visible ? 'opacity-30 md:opacity-45' : 'opacity-0',
      )}
    >
      <path
        d={landPath}
        stroke="#b08a55"
        strokeOpacity="0.55"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {visible &&
        cities.map((city, index) => {
          const end = toMap(city.latitude, city.longitude)
          const route = mapRoute(home, city)
          const chosen = city.name === selected.name
          return (
            <g key={city.name} className="max-md:hidden">
              <path
                d={route}
                pathLength={1}
                fill="none"
                stroke={chosen ? '#fff1c9' : '#d9c4a0'}
                strokeWidth={chosen ? 2.2 : 1}
                className={still ? undefined : 'route-draw'}
                style={{ animationDelay: `${index * 120}ms`, animationFillMode: 'backwards' }}
              />
              <circle cx={end.x} cy={end.y} r={chosen ? 4 : 2.4} fill="#fff1c9" />
            </g>
          )
        })}
      <circle cx={origin.x} cy={origin.y} r="4.5" fill="#fff1c9" />
    </svg>
  )
}
