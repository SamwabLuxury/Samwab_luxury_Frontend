import { useState } from 'react'
import { Link } from '@/shared/router'
import { cn } from '@/shared/lib/cn'
import {
  buttonStyles,
  Media,
  PlusIcon,
  Section,
  SectionHeader,
  TextLink,
  ZoomLens,
  type MediaAsset,
} from '@/shared/ui'

export interface PromisePillar {
  id: string
  numeral: string
  eyebrow: string
  /** Shown on the folded strip, e.g. "Across the US". */
  short: string
  title: string
  body: string
  cta: { label: string; to: string }
  image: MediaAsset
  /** Pinned on the photograph, e.g. the piece and its passport number. */
  caption?: string
  /**
   * F28: the designer's artwork (on its own dark ground): shown whole, without the magnifier,
   * rather than cropped like a bag photo.
   */
  artwork?: boolean
}

interface PromisePanelsProps {
  title: string
  pillars: readonly PromisePillar[]
  link?: { label: string; to: string }
  className?: string
}

/**
 * The promise as panels side by side: one open (its text on a dark panel, its photograph with a
 * magnifier), the others folded into numbered strips that open when chosen.
 */
export function PromisePanels({ title, pillars, link, className }: PromisePanelsProps) {
  const [openId, setOpenId] = useState(pillars[0]?.id)

  return (
    <Section {...(className ? { className } : {})}>
      <SectionHeader
        title={title}
        aside={
          link && (
            <TextLink to={link.to} className="text-[11px]">
              {link.label}
            </TextLink>
          )
        }
      />
      <ul className="mt-8 flex flex-col gap-3 lg:h-[440px] lg:flex-row">
        {pillars.map((pillar) =>
          pillar.id === openId ? (
            <OpenPillar key={pillar.id} pillar={pillar} />
          ) : (
            <li key={pillar.id} className="lg:w-24 lg:shrink-0">
              <button
                type="button"
                aria-expanded={false}
                onClick={() => setOpenId(pillar.id)}
                className="flex h-full w-full items-center justify-between gap-4 bg-sand px-5 py-4 text-left transition-colors hover:bg-line-gold lg:flex-col lg:py-6"
              >
                <span className="font-serif text-3xl text-gold">{pillar.numeral}</span>
                <span className="flex-1 font-serif text-2xl text-ink lg:flex-none lg:rotate-180 lg:[writing-mode:vertical-rl]">
                  {pillar.short}
                </span>
                <span className="flex size-7 items-center justify-center rounded-full border border-ink/40">
                  <PlusIcon className="size-3" />
                  <span className="sr-only">Open {pillar.short}</span>
                </span>
              </button>
            </li>
          ),
        )}
      </ul>
    </Section>
  )
}

function OpenPillar({ pillar }: { pillar: PromisePillar }) {
  return (
    <li className="grid flex-1 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
      <div className="flex flex-col bg-espresso p-7 text-cream">
        <span className="font-serif text-4xl text-gold">{pillar.numeral}</span>
        <p className="mt-6 font-mono text-micro tracking-[0.16em] text-gold-soft uppercase">
          {pillar.eyebrow}
        </p>
        <h3 className="mt-2 font-serif text-3xl leading-tight font-light">{pillar.title}</h3>
        <p className="mt-3 text-xs leading-relaxed text-cream/75">{pillar.body}</p>
        <Link
          to={pillar.cta.to}
          className={buttonStyles({ variant: 'light', size: 'sm', className: 'mt-6 self-start' })}
        >
          {pillar.cta.label}
        </Link>
      </div>
      <div className="relative min-h-72">
        {pillar.artwork ? (
          <Media
            asset={pillar.image}
            className="h-full min-h-72 bg-[#241008]"
            imageClassName="object-contain"
          />
        ) : (
          <ZoomLens className="h-full">
            <Media asset={pillar.image} className="h-full min-h-72" />
          </ZoomLens>
        )}
        {pillar.caption && (
          <p
            className={cn(
              'pointer-events-none absolute top-4 left-4 flex items-center gap-1.5 rounded-full',
              'bg-cream/95 px-3 py-1 font-mono text-[10px] text-ink',
            )}
          >
            <span aria-hidden className="size-1.5 rounded-full bg-gold" />
            {pillar.caption}
          </p>
        )}
      </div>
    </li>
  )
}
