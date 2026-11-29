import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Container } from '@/shared/ui'
import { comingSoonSlides, type ComingSoonId } from '../data/comingSoon.content'
import { useReducedMotion } from '../hooks/useReducedMotion'
import {
  AuctionStage,
  AuthenticateStage,
  ConsignStage,
  MatchStage,
  SellStage,
} from './ComingSoonStages'
import { SceneTabs } from './SceneTabs'

/** The second slideshow: what Samwab is building next, each with an illustration to try. */
export function ComingSoon() {
  const baseId = useId()
  const reducedMotion = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const [index, setIndex] = useState(0)
  const still = reducedMotion || paused

  const stages: Record<ComingSoonId, ReactNode> = {
    sell: <SellStage />,
    authenticate: <AuthenticateStage still={still} />,
    auction: <AuctionStage />,
    consign: <ConsignStage />,
    match: <MatchStage still={still} />,
  }

  return (
    <section aria-labelledby={`${baseId}-title`} className="bg-sand/60 py-12">
      <Container>
        <p className="inline-flex items-center gap-2 rounded-full border border-gold px-3 py-1 text-[10px] tracking-[0.14em] text-gold uppercase">
          <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-gold" />
          Coming soon
        </p>
        <h2 id={`${baseId}-title`} className="mt-3 font-serif text-3xl font-normal tracking-tight">
          Where Samwab is going next
        </h2>
      </Container>

      <Container
        className="mt-8 grid"
        onFocus={(event) => setHeld(event.target.matches(':focus-visible'))}
        onBlur={() => setHeld(false)}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
      >
        {comingSoonSlides.map((slide, position) => {
          const active = position === index
          return (
            <div
              key={slide.id}
              id={`${baseId}-${slide.id}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${slide.id}`}
              className={cn(
                'grid items-center gap-8 self-center transition-[opacity,translate,visibility] duration-500 [grid-area:1/1] md:grid-cols-[0.8fr_1.2fr] md:gap-14',
                active ? 'visible' : 'invisible translate-x-6 opacity-0',
              )}
            >
              <div>
                <p className="text-[10px] tracking-[0.14em] text-gold uppercase">
                  Coming soon · {slide.label}
                </p>
                <h3 className="mt-2 font-serif text-4xl leading-tight font-light tracking-tight md:text-5xl">
                  {slide.title}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/80">{slide.body}</p>
                <p className="mt-4 text-[11px] text-muted">{slide.hint}</p>
              </div>
              <div className="min-w-0">{stages[slide.id]}</div>
            </div>
          )
        })}
      </Container>

      <Container className="mt-8 flex items-center gap-4">
        <SceneTabs
          baseId={baseId}
          label="Coming soon"
          scenes={comingSoonSlides}
          index={index}
          onChange={setIndex}
          still={still}
          held={held}
          tone="onLight"
        />
        {!reducedMotion && (
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
            className="shrink-0 text-[10px] text-muted underline underline-offset-4 hover:text-ink"
          >
            {paused ? 'Play slideshow' : 'Pause slideshow'}
          </button>
        )}
      </Container>
    </section>
  )
}
