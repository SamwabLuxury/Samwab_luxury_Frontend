import { useEffect, useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { formatDropLabel, type Drop } from '@/features/drops'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { capitalise, spellCount } from '@/shared/lib/text'
import { buttonStyles, Container, Eyebrow } from '@/shared/ui'
import {
  heroCities,
  heroScenes,
  HOME_PLACE,
  inspectPhoto,
  RETURN_HOURS,
  type HeroSceneId,
} from '../data/hero.content'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { Place } from '../lib/world'
import { Globe } from './Globe'
import { InspectStage, PiecesStage, ReturnsStage } from './HeroStages'
import { LogoEmblem } from './LogoEmblem'
import { RollingPieces } from './RollingPieces'
import { SceneTabs } from './SceneTabs'
import { WorldBackdrop } from './WorldBackdrop'

/** How long each featured piece stays in the ring. */
const PIECE_MS = 2_600
const titleClass =
  'font-serif text-4xl leading-[1.05] font-light tracking-tight md:text-5xl lg:text-[56px]'
const bodyClass = 'mt-3 max-w-md text-sm leading-relaxed text-white/80'
const cta = buttonStyles({ variant: 'light', size: 'sm' })
const quiet = buttonStyles({ variant: 'outline-light', size: 'sm' })

/** The home page opener: the rolling emblem, framing a different part of what Samwab does each time. */
export function BrandHero({ drop, ctaHref = '#drop' }: { drop: Drop; ctaHref?: string }) {
  const baseId = useId()
  const reducedMotion = useReducedMotion()
  const [paused, setPaused] = useState(false)
  /** True while someone is using a scene, so it doesn't change under them. */
  const [held, setHeld] = useState(false)
  const still = reducedMotion || paused

  const [sceneIndex, setSceneIndex] = useState(0)
  const [pieceIndex, setPieceIndex] = useState(0)
  const [city, setCity] = useState<Place>(heroCities[0])
  const [hours, setHours] = useState(6)

  const scene = heroScenes[sceneIndex]?.id ?? 'drop'
  const pieces = drop.pieces
  const piece = pieces[pieceIndex]
  const stepPiece = (by: number) =>
    setPieceIndex((index) => (index + by + pieces.length) % pieces.length)
  const hoursLeft = Math.max(0, RETURN_HOURS - hours)

  useEffect(() => {
    if (scene !== 'pieces' || still || held) return undefined
    const timer = window.setInterval(
      () => setPieceIndex((index) => (index + 1) % pieces.length),
      PIECE_MS,
    )
    return () => window.clearInterval(timer)
  }, [scene, still, held, pieces.length])

  const stages: Record<HeroSceneId, ReactNode> = {
    drop: undefined,
    pieces: <PiecesStage pieces={pieces} index={pieceIndex} />,
    authenticated: <InspectStage photo={inspectPhoto} />,
    worldwide: <Globe home={HOME_PLACE} cities={heroCities} selected={city} still={still} />,
    returns: <ReturnsStage hours={hours} />,
  }

  const panels: Record<HeroSceneId, ReactNode> = {
    drop: (
      <>
        <Eyebrow tone="light" className="mb-3">
          {formatDropLabel(drop)} · Now open
        </Eyebrow>
        <h1 className={titleClass}>{drop.title}.</h1>
        <p className={bodyClass}>
          {capitalise(spellCount(pieces.length))} pieces chosen for the way they’ll be used, not the
          way they’re photographed. Each one authenticated by LegitApp before it was listed.
        </p>
        <a href={ctaHref} className={cn(cta, 'mt-6')}>
          Shop the drop
        </a>
      </>
    ),
    pieces: (
      <>
        <Eyebrow tone="light" className="mb-3">
          Featured · {pieceIndex + 1} of {pieces.length}
        </Eyebrow>
        <h2 className={cn(titleClass, 'min-h-[2.1em]')}>{piece?.name}</h2>
        <p className={bodyClass}>
          {piece?.designer} · {piece?.grade} · {formatPrice(piece?.price ?? 0)} USD
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {piece && (
            <Link to={paths.piece(piece.id)} className={cta}>
              See this piece
            </Link>
          )}
          <button type="button" className={quiet} onClick={() => stepPiece(-1)}>
            Previous
          </button>
          <button type="button" className={quiet} onClick={() => stepPiece(1)}>
            Next
          </button>
        </div>
      </>
    ),
    authenticated: (
      <>
        <Eyebrow tone="light" className="mb-3">
          What we do · Authentication
        </Eyebrow>
        <h2 className={titleClass}>Authenticated by LegitApp.</h2>
        <p className={bodyClass}>
          If it’s listed, it has passed. Move over the photo, or tap it, to look closer at the bag
          and its tag.
        </p>
        <Link to={paths.trust('how-we-check')} className={cn(cta, 'mt-6')}>
          How we check
        </Link>
      </>
    ),
    worldwide: (
      <>
        <Eyebrow tone="light" className="mb-3">
          What we do · Delivery
        </Eyebrow>
        <h2 className={titleClass}>From Illinois to wherever you are.</h2>
        <p className={bodyClass}>
          Available worldwide. Your own courier collects in Illinois and brings it to you. Drag the
          globe to turn it.
        </p>
        <div role="group" aria-label="Try a destination" className="mt-5 flex flex-wrap gap-2">
          {heroCities.map((option) => (
            <button
              key={option.name}
              type="button"
              aria-pressed={option.name === city.name}
              onClick={() => setCity(option)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[11px] transition-colors',
                option.name === city.name
                  ? 'border-gold-soft bg-gold-soft text-espresso'
                  : 'border-white/40 text-white hover:border-white',
              )}
            >
              {option.name}
            </button>
          ))}
        </div>
      </>
    ),
    returns: (
      <>
        <Eyebrow tone="light" className="mb-3">
          What we do · Returns
        </Eyebrow>
        <h2 className={titleClass}>24 hours to be sure.</h2>
        <label className="mt-4 block max-w-sm text-sm text-white/80">
          Hours since it was delivered: {hours}
          <input
            type="range"
            min={0}
            max={30}
            value={hours}
            onChange={(event) => setHours(Number(event.target.value))}
            className="mt-2 w-full accent-gold"
          />
        </label>
        <p className="mt-2 text-sm text-gold-soft" aria-live="polite">
          {hoursLeft > 0
            ? `You can still return it. ${hoursLeft} ${hoursLeft === 1 ? 'hour' : 'hours'} left.`
            : 'The return window has closed.'}
        </p>
        <Link to={paths.trust('returns')} className={cn(cta, 'mt-5')}>
          How returns work
        </Link>
      </>
    ),
  }

  return (
    <section
      aria-label="What Samwab does"
      className="brand-hero relative isolate overflow-hidden text-white"
    >
      <WorldBackdrop
        home={HOME_PLACE}
        cities={heroCities}
        selected={city}
        visible={scene === 'worldwide'}
        still={still}
      />
      <Container
        className="grid items-center gap-8 pt-8 pb-6 md:grid-cols-2 md:gap-12"
        // Keyboard focus only: a mouse click must not hold the scene for good.
        onFocus={(event) => setHeld(event.target.matches(':focus-visible'))}
        onBlur={() => setHeld(false)}
      >
        {/* Every panel shares one grid cell, so changing scene never moves the page. */}
        <div className="order-2 grid md:order-1">
          {heroScenes.map(({ id }, index) => {
            const active = index === sceneIndex
            return (
              <div
                key={id}
                id={`${baseId}-${id}`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-${id}`}
                onPointerEnter={() => setHeld(true)}
                onPointerLeave={() => setHeld(false)}
                className={cn(
                  'self-center transition-[opacity,translate,visibility] duration-500 [grid-area:1/1]',
                  active ? 'visible' : 'invisible translate-y-3 opacity-0',
                )}
              >
                {panels[id]}
              </div>
            )
          })}
        </div>
        <div
          className="order-1 md:order-2"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
        >
          <LogoEmblem
            still={still}
            stage={stages[scene]}
            rollKey={scene}
            className="mx-auto w-full max-w-[260px] md:max-w-[clamp(260px,44vh,420px)]"
          />
        </div>
      </Container>

      <Container className="flex items-center gap-4 pb-5">
        <SceneTabs
          baseId={baseId}
          label="What Samwab does"
          scenes={heroScenes}
          index={sceneIndex}
          onChange={setSceneIndex}
          still={still}
          held={held}
        />
        {!reducedMotion && (
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
            className="shrink-0 text-[10px] text-white/70 underline underline-offset-4 hover:text-white"
          >
            {paused ? 'Play animation' : 'Pause animation'}
          </button>
        )}
        <Link
          to={routes.shop}
          className="hidden shrink-0 text-[10px] text-white/70 underline underline-offset-4 hover:text-white sm:block"
        >
          All pieces
        </Link>
      </Container>
      <RollingPieces pieces={pieces} still={still} />
    </section>
  )
}
