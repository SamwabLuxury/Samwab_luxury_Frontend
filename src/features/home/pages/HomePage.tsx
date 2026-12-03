import type { ReactNode } from 'react'
import {
  defaultPhase,
  DropFeatureGrid,
  DropPiecesSection,
  EarlyAccessHero,
  formatDropLabel,
  formatDropTime,
  heroImages,
  LiveHero,
  NextDropSection,
  RecapHero,
  TeaserGrid,
  TeaserHero,
  useDropPhase,
  useDrops,
  type DropPhase,
  type DropSchedule,
} from '@/features/drops'
import { paths, routes } from '@/shared/config'
import { buttonStyles, ImageBanner, TrustStrip } from '@/shared/ui'
import { PromisePanels } from '../components/PromisePanels'
import { ServiceSplit } from '../components/ServiceSplit'
import { VaultCarousel } from '../components/VaultCarousel'
import { promisePillars, servicePanels, trustPoints } from '../data/home.content'
import { useVaultTiles } from '../model/useVaultTiles'

interface PhaseLayout {
  hero: ReactNode
  /** The section directly under the trust bar. */
  featured: ReactNode
  /** Whether the page closes with the next-drop sign-up band. */
  showNextDrop: boolean
}

/** The page's shape for a phase of the drops. Components stay generic; content comes from here. */
function layoutFor(phase: DropPhase | null, drops: DropSchedule): PhaseLayout | null {
  const next = drops.upcoming
  const nextOpensAt = next ? formatDropTime(new Date(next.opensAt)) : null

  if (phase === 'live' && drops.open) {
    return {
      hero: <LiveHero drop={drops.open} />,
      featured: <DropFeatureGrid drop={drops.open} shopHref={routes.shop} />,
      showNextDrop: true,
    }
  }
  if (phase === 'early-access' && drops.members) {
    const drop = drops.members
    return {
      hero: <EarlyAccessHero drop={drop} image={heroImages.earlyAccess} />,
      // Visitors who aren't on the list see no lots until the drop opens to everyone.
      featured:
        drop.pieces.length > 0 ? (
          <DropPiecesSection
            title={formatDropLabel(drop)}
            aside={`Early access · Everyone else ${formatDropTime(new Date(drop.opensAt))}`}
            pieces={drop.pieces}
          />
        ) : null,
      showNextDrop: false,
    }
  }
  if (phase === 'teaser' && next) {
    return {
      hero: <TeaserHero drop={next} image={heroImages.teaser} />,
      featured:
        drops.teaser.pieces.length > 0 ? (
          <TeaserGrid pieces={drops.teaser.pieces} aside={`Revealed ${nextOpensAt}`} />
        ) : null,
      showNextDrop: false,
    }
  }
  if (phase === 'recap' && drops.closed) {
    const sold = drops.closed.pieces.filter((piece) => piece.status === 'sold')
    return {
      hero: <RecapHero drop={drops.closed} next={next} image={heroImages.recap} />,
      featured:
        sold.length > 0 ? (
          <DropPiecesSection title="What sold" aside="View all" pieces={sold} />
        ) : null,
      showNextDrop: true,
    }
  }
  return null
}

/** Between drops (or before the first), the page leads with the vault itself. */
const vaultLayout: PhaseLayout = {
  hero: (
    <ImageBanner image={heroImages.live} eyebrow="The vault" title="Always open.">
      <a
        href={routes.shop}
        className={buttonStyles({ variant: 'light', size: 'sm', className: 'mt-7' })}
      >
        Shop the vault
      </a>
    </ImageBanner>
  ),
  featured: null,
  showNextDrop: true,
}

export function HomePage() {
  const { status, schedule } = useDrops()
  const phase = useDropPhase(defaultPhase(schedule))
  const tiles = useVaultTiles()
  const layout = layoutFor(phase, schedule) ?? vaultLayout

  return (
    <>
      {status === 'loading' ? (
        <div aria-busy="true" aria-label="Loading the drop" className="h-[560px] bg-espresso" />
      ) : (
        layout.hero
      )}
      <TrustStrip points={trustPoints} />
      {layout.featured}
      <PromisePanels
        title="Our promise"
        pillars={promisePillars}
        link={{ label: 'Read the full guarantee', to: paths.trust('how-we-check') }}
      />
      <VaultCarousel title="Shop the vault" tiles={tiles} />
      {layout.showNextDrop && schedule.upcoming && (
        <NextDropSection drop={schedule.upcoming} previews={schedule.teaser.previews} />
      )}
      <ServiceSplit panels={servicePanels} />
    </>
  )
}
