/** What the emblem's ring frames in each scene of the home hero. */
import { useState, type PointerEvent } from 'react'
import { Link } from 'react-router'
import type { Product } from '@/features/catalog'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Media, type MediaAsset } from '@/shared/ui'
import { RETURN_HOURS } from '../data/hero.content'

/** Featured pieces, one at a time; the photo opens the piece. */
export function PiecesStage({ pieces, index }: { pieces: readonly Product[]; index: number }) {
  const current = pieces[index]
  return (
    <Link
      to={current ? paths.piece(current.id) : '#'}
      aria-label={current ? `See ${current.designer} ${current.name}` : undefined}
      className="block size-full"
    >
      {pieces.map((piece, position) => (
        <Media
          key={piece.id}
          asset={{ ...piece.image, alt: '' }}
          priority
          className={cn(
            'absolute inset-0 transition-[opacity,transform] duration-700 ease-out',
            position === index ? 'opacity-100' : 'scale-110 -rotate-12 opacity-0',
          )}
        />
      ))}
    </Link>
  )
}

/** A photo to look at closely: it magnifies under the pointer, or on tap. */
export function InspectStage({ photo }: { photo: MediaAsset }) {
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null)

  function look(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    setLens({
      x: ((event.clientX - box.left) / box.width) * 100,
      y: ((event.clientY - box.top) / box.height) * 100,
    })
  }

  return (
    <div
      className="size-full cursor-zoom-in"
      onPointerDown={look}
      onPointerMove={look}
      onPointerLeave={() => setLens(null)}
    >
      <div
        className="size-full transition-transform duration-300 ease-out"
        style={{
          transform: lens ? 'scale(2)' : 'scale(1)',
          transformOrigin: lens ? `${lens.x}% ${lens.y}%` : 'center',
        }}
      >
        <Media asset={photo} priority className="size-full" />
      </div>
    </div>
  )
}

const DIAL_RADIUS = 70

/** The 24-hour return window as a dial that empties as hours pass. */
export function ReturnsStage({ hours }: { hours: number }) {
  const left = Math.max(0, RETURN_HOURS - hours)
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={left > 0 ? `${left} hours left to return` : 'Return window closed'}
      className="size-full bg-black/40"
    >
      <g stroke="#b08a55" strokeOpacity="0.6">
        {Array.from({ length: RETURN_HOURS }, (_, hour) => (
          <line
            key={hour}
            x1="100"
            y1="16"
            x2="100"
            y2={hour % 6 === 0 ? 26 : 21}
            transform={`rotate(${(hour * 360) / RETURN_HOURS} 100 100)`}
          />
        ))}
      </g>
      <circle
        cx="100"
        cy="100"
        r={DIAL_RADIUS}
        fill="none"
        stroke="#b08a55"
        strokeOpacity="0.25"
        strokeWidth="6"
      />
      <circle
        cx="100"
        cy="100"
        r={DIAL_RADIUS}
        fill="none"
        stroke="#f2dfb4"
        strokeWidth="6"
        pathLength={1}
        strokeDasharray={`${left / RETURN_HOURS} 1`}
        transform="rotate(-90 100 100)"
        className="transition-[stroke-dasharray] duration-500"
      />
      <g fill="#f6f2eb" textAnchor="middle">
        <text x="100" y="112" fontSize="44" className="font-serif">
          {left}
        </text>
        <text x="100" y="130" fontSize="10">
          {left === 1 ? 'hour left' : 'hours left'}
        </text>
      </g>
    </svg>
  )
}
