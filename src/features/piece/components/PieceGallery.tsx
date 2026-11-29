import { useCallback, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { useDismiss } from '@/shared/lib/useDismiss'
import { Eyebrow, Media, TextButton, ZoomLens } from '@/shared/ui'
import type { GalleryShot } from '../types'

interface PieceGalleryProps {
  name: string
  shots: readonly GalleryShot[]
}

/** Thumbnail rail and main photo; the photo opens a full-screen viewer listing every shot. */
export function PieceGallery({ name, shots }: PieceGalleryProps) {
  const [active, setActive] = useState(0)
  const [viewing, setViewing] = useState(false)
  const shot = shots[active]
  if (!shot) return null

  return (
    <div className="grid grid-cols-[56px_1fr] gap-3 md:grid-cols-[64px_1fr] md:gap-4">
      <ul aria-label="Photos" className="flex flex-col gap-2">
        {shots.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              aria-label={`Show ${item.caption.toLowerCase()}`}
              aria-current={index === active}
              onClick={() => setActive(index)}
              className={cn(
                'block w-full border transition-opacity',
                index === active ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <Media asset={item.asset} className="aspect-square" imageClassName={item.focus} />
            </button>
          </li>
        ))}
        <li className="pt-1 text-center font-mono text-[9px] text-muted">
          {active + 1}/{shots.length}
        </li>
      </ul>

      <button
        type="button"
        onClick={() => setViewing(true)}
        aria-label={`Open ${shot.caption.toLowerCase()} full screen`}
        className="relative block cursor-zoom-in self-start"
      >
        <ZoomLens>
          <Media asset={shot.asset} priority className="aspect-[4/5]" imageClassName={shot.focus} />
        </ZoomLens>
        <span className="absolute bottom-3 left-3 bg-paper/90 px-2 py-1 text-[10px] text-ink">
          {shot.caption} · tap to look closer
        </span>
      </button>

      {viewing && (
        <GalleryViewer
          name={name}
          shots={shots}
          active={active}
          onSelect={setActive}
          onClose={() => setViewing(false)}
        />
      )}
    </div>
  )
}

interface GalleryViewerProps extends PieceGalleryProps {
  active: number
  onSelect: (index: number) => void
  onClose: () => void
}

function GalleryViewer({ name, shots, active, onSelect, onClose }: GalleryViewerProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => onClose(), [onClose])
  useDismiss(panelRef, close)
  const shot = shots[active]
  if (!shot) return null

  const step = (delta: number) => onSelect((active + delta + shots.length) % shots.length)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${name} photos`}
      className="fixed inset-0 z-50 bg-ink/40 p-4 md:p-10"
    >
      <div ref={panelRef} className="mx-auto flex h-full max-w-6xl flex-col bg-cream md:flex-row">
        <Media
          asset={shot.asset}
          className="min-h-0 flex-1"
          imageClassName={cn('object-cover', shot.focus)}
        />
        <aside className="flex w-full shrink-0 flex-col p-6 md:w-72">
          <div className="flex items-center justify-between">
            <Eyebrow tone="muted">
              {active + 1} of {shots.length}
            </Eyebrow>
            <TextButton onClick={onClose}>Close</TextButton>
          </div>
          <h2 className="mt-2 font-serif text-2xl">{shot.caption}</h2>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {shots.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={index === active}
                  onClick={() => onSelect(index)}
                  className={cn(
                    'flex w-full items-center gap-3 py-2 text-left text-[11px]',
                    index === active ? 'text-ink' : 'text-muted hover:text-ink',
                  )}
                >
                  <Media
                    asset={item.asset}
                    className="size-8 shrink-0"
                    imageClassName={item.focus}
                  />
                  <span className="font-mono text-[9px]">{String(index + 1).padStart(2, '0')}</span>
                  {item.caption}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex gap-5 pt-6">
            <TextButton onClick={() => step(-1)}>Previous</TextButton>
            <TextButton onClick={() => step(1)}>Next</TextButton>
          </div>
        </aside>
      </div>
    </div>
  )
}
