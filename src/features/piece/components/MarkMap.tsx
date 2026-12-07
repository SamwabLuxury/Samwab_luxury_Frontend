import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Eyebrow, Media, Pill, type MediaAsset } from '@/shared/ui'
import type { ConditionMark } from '../types'

interface MarkMapProps {
  photo: MediaAsset
  marks: readonly ConditionMark[]
  /** Null while the piece is not graded yet. */
  grade: string | null
}

const MAGNIFIER_ZOOM = 3

/** The grading photo with every mark pinned; a loupe enlarges the mark in focus. */
export function MarkMap({ photo, marks, grade }: MarkMapProps) {
  const [index, setIndex] = useState(0)
  const [view, setView] = useState<'marks' | 'clean'>('marks')
  const mark = marks[index]
  if (!mark) return null

  const step = (delta: number) => setIndex((index + delta + marks.length) % marks.length)

  return (
    <div className="mx-auto max-w-2xl rounded-[3px] border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Eyebrow>{grade ? `Condition · ${grade}` : 'Condition'}</Eyebrow>
          <p className="mt-1 text-[11px] text-ink">{marks.length} marks, photographed at grading</p>
        </div>
        <div
          role="group"
          aria-label="View"
          className="flex rounded-full border border-line p-0.5 text-[10px]"
        >
          {(['marks', 'clean'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className={cn(
                'rounded-full px-3 py-1',
                view === option ? 'bg-sand text-ink' : 'text-muted',
              )}
            >
              {option === 'marks' ? 'Marks' : 'Without marks'}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-4 overflow-hidden">
        <Media asset={photo} className="aspect-[3/2]" />
        {view === 'marks' && (
          <>
            {marks.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Mark ${i + 1}: ${item.label}`}
                onClick={() => setIndex(i)}
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                className={cn(
                  'absolute size-3 -translate-1/2 rounded-full border-2 border-white shadow',
                  i === index ? 'bg-gold' : 'bg-ink/60',
                )}
              />
            ))}
            <span
              aria-hidden
              className="pointer-events-none absolute size-28 -translate-1/2 rounded-full border-2 border-white bg-no-repeat shadow-lg"
              style={{
                left: `${mark.x}%`,
                top: `${mark.y}%`,
                backgroundImage: `url(${photo.src})`,
                backgroundSize: `${MAGNIFIER_ZOOM * 100}%`,
                backgroundPosition: `${mark.x}% ${mark.y}%`,
              }}
            />
          </>
        )}
      </div>

      <ul className="mt-2 grid grid-cols-7 gap-1.5" aria-label="Marks">
        {marks.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              aria-label={item.label}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                'block w-full border',
                i === index ? 'border-ink' : 'border-transparent',
              )}
            >
              <span
                className="block aspect-square bg-tone-mist bg-no-repeat"
                style={{
                  backgroundImage: `url(${photo.src})`,
                  backgroundSize: `${MAGNIFIER_ZOOM * 100}%`,
                  backgroundPosition: `${item.x}% ${item.y}%`,
                }}
              />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center gap-4">
        <span className="font-mono text-[10px] text-muted">
          {index + 1} / {marks.length}
        </span>
        <div className="flex-1">
          <p className="flex items-center gap-2 font-serif text-lg">
            {mark.label}
            <Pill>Minor</Pill>
          </p>
          <p className="text-[11px] text-muted">{mark.note}</p>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Previous mark"
            onClick={() => step(-1)}
            className="size-7 rounded-[2px] border border-line text-xs hover:border-ink"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next mark"
            onClick={() => step(1)}
            className="size-7 rounded-[2px] border border-line text-xs hover:border-ink"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  )
}
