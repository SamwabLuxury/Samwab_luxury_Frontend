import type { ReactNode } from 'react'
import {
  currentDrop,
  DropPiecesSection,
  EarlyAccessHero,
  formatDropLabel,
  formatDropTime,
  heroImages,
  LiveHero,
  nextDrop,
  NextDropSection,
  nextDropPreview,
  RecapHero,
  recapPieces,
  TeaserGrid,
  TeaserHero,
  teaserPieces,
  useDropPhase,
  type DropPhase,
} from '@/features/drops'
import { paths } from '@/shared/config'
import { spellCount } from '@/shared/lib/text'
import { TrustStrip } from '@/shared/ui'
import { AuthenticationSection } from '../components/AuthenticationSection'
import { ServiceSplit } from '../components/ServiceSplit'
import { VaultCarousel } from '../components/VaultCarousel'
import {
  authenticationImage,
  authenticationSteps,
  servicePanels,
  trustPoints,
  vaultTiles,
} from '../data/home.content'

interface PhaseLayout {
  hero: ReactNode
  /** The section directly under the trust bar. */
  featured: ReactNode
  /** Whether the page closes with the next-drop sign-up band. */
  showNextDrop: boolean
}

const nextOpensAt = formatDropTime(new Date(nextDrop.opensAt))

/** The page's shape for each phase of the drop. Components stay generic; content lives here. */
const layouts: Record<DropPhase, PhaseLayout> = {
  teaser: {
    hero: <TeaserHero drop={nextDrop} image={heroImages.teaser} />,
    featured: <TeaserGrid pieces={teaserPieces} aside={`Revealed ${nextOpensAt}`} />,
    showNextDrop: false,
  },
  'early-access': {
    hero: <EarlyAccessHero drop={nextDrop} image={heroImages.earlyAccess} />,
    featured: (
      <DropPiecesSection
        title={formatDropLabel(nextDrop)}
        aside={`Early access · Everyone else ${nextOpensAt}`}
        pieces={nextDrop.pieces}
      />
    ),
    showNextDrop: false,
  },
  live: {
    hero: <LiveHero drop={currentDrop} image={heroImages.live} />,
    featured: (
      <DropPiecesSection
        eyebrow={`${formatDropLabel(currentDrop)} · ${currentDrop.title}`}
        title={`All ${spellCount(currentDrop.pieces.length)} pieces`}
        aside="Each piece is one of one · Closes Sunday, 23:59"
        pieces={currentDrop.pieces}
        cta={{ label: 'See the drop', href: '#drop' }}
      />
    ),
    showNextDrop: true,
  },
  recap: {
    hero: <RecapHero drop={currentDrop} next={nextDrop} image={heroImages.recap} />,
    featured: <DropPiecesSection title="What sold" aside="View all" pieces={recapPieces} />,
    showNextDrop: true,
  },
}

export function HomePage() {
  const layout = layouts[useDropPhase()]

  return (
    <>
      {layout.hero}
      <TrustStrip points={trustPoints} />
      {layout.featured}
      <VaultCarousel title="Shop the vault" tiles={vaultTiles} />
      <AuthenticationSection
        eyebrow="Our promise"
        title="Checked before it reaches you. Vouched for after."
        steps={authenticationSteps}
        image={authenticationImage}
        link={{ label: 'How we check every piece', to: paths.trust('how-we-check') }}
      />
      {layout.showNextDrop && <NextDropSection drop={nextDrop} previews={nextDropPreview} />}
      <ServiceSplit panels={servicePanels} />
    </>
  )
}
