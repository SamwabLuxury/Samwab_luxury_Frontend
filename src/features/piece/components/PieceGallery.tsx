import { useRef, useState, type ReactNode, type UIEvent } from 'react'
import { Link } from '@/shared/router'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { useDialogFocus } from '@/shared/lib/useDialogFocus'
import {
  ArrowRightIcon,
  ChevronRightIcon,
  CloseIcon,
  Media,
  SearchIcon,
  ZoomLens,
} from '@/shared/ui'
import type { GalleryShot } from '../types'

interface PieceGalleryProps {
  /** "Lot 01 · Kelly 28" over the viewer; the piece's name when it has no lot. */
  title: string
  name: string
  shots: readonly GalleryShot[]
  /** The buttons over the phone photo: back, save, share. */
  actions?: ReactNode
}

/**
 * Phones (Figma 03 · Piece page · mobile): the photos fill the width and swipe sideways, with
 * "1 / 14 · Look closer". Computers: a thumbnail rail beside the photo, with a magnifier. Both
 * open "Look closer", every photo full screen with what to look at in it.
 */
/** F36 (Figma 03): the photos can't show everything, so say how to see more. */
function MorePhotos({ count, className }: { count: number; className?: string }) {
  return (
    <p className={className}>
      {count === 1 ? '1 photo' : `${count} photos`} ·{' '}
      <Link to={routes.concierge} className="text-ink underline underline-offset-4">
        Ask for more on WhatsApp
      </Link>
    </p>
  )
}

export function PieceGallery({ title, name, shots, actions }: PieceGalleryProps) {
  const [active, setActive] = useState(0)
  const [viewing, setViewing] = useState(false)
  const shot = shots[active]
  if (!shot) return null

  function track(event: UIEvent<HTMLUListElement>) {
    const { scrollLeft, clientWidth } = event.currentTarget
    if (clientWidth > 0) setActive(Math.min(shots.length - 1, Math.round(scrollLeft / clientWidth)))
  }

  return (
    <>
      {/* Phones */}
      <div className="relative -mx-4 md:hidden">
        <ul
          aria-label={`${name}, photos`}
          onScroll={track}
          className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto"
        >
          {shots.map((item, index) => (
            <li
              key={item.id}
              aria-label={`${index + 1} of ${shots.length}: ${item.caption}`}
              className="w-full shrink-0 snap-start"
            >
              <Media
                asset={item.asset}
                {...(index === 0 ? { priority: true } : {})}
                className="aspect-[390/515]"
                imageClassName={item.focus}
              />
            </li>
          ))}
        </ul>
        {actions && <div className="absolute inset-x-3 top-3 flex justify-between">{actions}</div>}
        <button
          type="button"
          onClick={() => setViewing(true)}
          className="absolute bottom-9 left-4 flex min-h-11 items-center gap-2 rounded-full bg-cream/95 px-4 font-mono text-[13px] text-ink"
        >
          <SearchIcon aria-hidden className="size-4" />
          <span aria-live="polite">
            {active + 1} / {shots.length}
          </span>
          <span aria-hidden>·</span> Look closer
        </button>
        {/* The pill beside it already counts the photos. */}
        <Link
          to={routes.concierge}
          aria-label="Ask for more photos on WhatsApp"
          className="absolute right-4 bottom-9 flex min-h-11 items-center rounded-full bg-cream/95 px-4 text-[13px] text-ink"
        >
          Ask for more
        </Link>
      </div>

      {/* Computers */}
      <div className="hidden grid-cols-[64px_1fr] gap-4 md:grid">
        <ul aria-label="Photos" className="flex flex-col gap-2">
          {shots.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={`Show ${item.caption.toLowerCase()}`}
                aria-current={index === active}
                onClick={() => setActive(index)}
                className={cn(
                  'block w-full border transition-opacity motion-reduce:transition-none',
                  index === active
                    ? 'border-ink'
                    : 'border-transparent opacity-70 hover:opacity-100',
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
          aria-label={`Look closer at ${shot.caption.toLowerCase()}`}
          className="relative block cursor-zoom-in"
        >
          <ZoomLens>
            <Media
              asset={shot.asset}
              priority
              className="aspect-[4/5]"
              imageClassName={shot.focus}
            />
          </ZoomLens>
          <span className="absolute bottom-3 left-3 bg-paper/90 px-2 py-1 text-[10px] text-ink">
            {shot.caption} · Look closer
          </span>
        </button>
        <MorePhotos count={shots.length} className="col-start-2 text-[11px] text-muted" />
      </div>

      {viewing && (
        <LookCloser
          title={title}
          shots={shots}
          active={active}
          onSelect={setActive}
          onClose={() => setViewing(false)}
        />
      )}
    </>
  )
}

interface LookCloserProps {
  title: string
  shots: readonly GalleryShot[]
  active: number
  onSelect: (index: number) => void
  onClose: () => void
}

const two = (value: number) => String(value).padStart(2, '0')

/** "Look closer" (Figma 03 · mobile): one photo at a time, its title and what to look at. */
function LookCloser({ title, shots, active, onSelect, onClose }: LookCloserProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  useDialogFocus(panelRef, onClose)
  const shot = shots[active]
  if (!shot) return null
  const step = (delta: number) => onSelect((active + delta + shots.length) % shots.length)

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Look closer: ${title}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-cream outline-none md:flex-row"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1)
        if (event.key === 'ArrowLeft') step(-1)
      }}
    >
      <div className="flex h-14 shrink-0 items-center justify-between px-4 md:hidden">
        <p className="text-[15px] text-ink">{title}</p>
        <CloseButton onClose={onClose} />
      </div>
      <Media
        asset={shot.asset}
        className="aspect-[390/407] shrink-0 md:aspect-auto md:min-h-0 md:flex-1"
        imageClassName={cn('object-cover', shot.focus)}
      />
      <aside className="flex flex-col px-4 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:w-96 md:shrink-0 md:p-10">
        <div className="hidden items-center justify-between md:flex">
          <p className="text-xs text-ink">{title}</p>
          <CloseButton onClose={onClose} />
        </div>
        <p className="text-[13px] tracking-[0.14em] text-muted uppercase md:mt-8 md:text-[10px]">
          Detail {two(active + 1)} / {two(shots.length)}
        </p>
        {shot.untitled ? (
          // A photo staff haven't named: the count above says which one it is.
          <h2 aria-live="polite" className="sr-only">
            {shot.caption}
          </h2>
        ) : (
          <h2 aria-live="polite" className="mt-3 font-serif text-[40px] leading-tight font-normal">
            {shot.caption}
          </h2>
        )}
        {shot.note && (
          <p className="mt-3 font-serif text-[22px] leading-snug text-ink/80 md:text-lg">
            {shot.note}
          </p>
        )}
        <ul aria-label="Photos" className="mt-5 scrollbar-none flex gap-2 overflow-x-auto">
          {shots.map((item, index) => (
            <li key={item.id} className="shrink-0">
              <button
                type="button"
                aria-label={`Show ${item.caption.toLowerCase()}`}
                aria-current={index === active}
                onClick={() => onSelect(index)}
                className={cn(
                  'block size-12 border-2',
                  index === active ? 'border-ink' : 'border-transparent opacity-80',
                )}
              >
                <Media asset={item.asset} className="size-full" imageClassName={item.focus} />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-1 md:mt-auto md:pt-8">
          <button
            type="button"
            onClick={() => step(-1)}
            className="flex min-h-11 items-center gap-2 text-[15px] text-ink md:text-xs"
          >
            <ArrowRightIcon aria-hidden className="size-3.5 rotate-180" /> Previous
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            className="flex min-h-11 items-center gap-2 text-[15px] text-ink md:text-xs"
          >
            Next <ArrowRightIcon aria-hidden className="size-3.5" />
          </button>
          <Link
            to={routes.concierge}
            className="ml-auto flex min-h-11 items-center gap-1 text-[15px] text-ink md:text-xs"
          >
            Need another angle? Ask on WhatsApp <ChevronRightIcon aria-hidden className="size-4" />
          </Link>
        </div>
      </aside>
    </div>
  )
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="-mr-2 flex min-h-11 items-center gap-2 px-2 text-[15px] text-ink underline underline-offset-4 md:text-xs"
    >
      Close <CloseIcon aria-hidden className="size-3.5" />
    </button>
  )
}
