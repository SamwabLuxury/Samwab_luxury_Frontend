import { EmailSignupForm } from '@/features/newsletter'
import { Eyebrow, Media, Section, type MediaAsset } from '@/shared/ui'
import { formatDropTime } from '../lib/countdown'
import { formatDropLabel } from '../lib/dropLabel'
import type { Drop } from '../types'

interface NextDropSectionProps {
  drop: Drop
  previews: readonly MediaAsset[]
  description?: string
}

/** Sand band announcing a drop, with a sign-up and a preview strip. */
export function NextDropSection({
  drop,
  previews,
  description = 'Covers only until it opens. List members see every piece 24 hours early; one email a week.',
}: NextDropSectionProps) {
  return (
    <Section tone="sand" spacing="sm">
      {/* Phones: title, previews, then the sign-up (Figma 01 · mobile). Wider: sign-up beside
          the title, previews under both. */}
      <div className="grid gap-6 md:flex md:items-end md:justify-between">
        <div>
          <Eyebrow className="mb-3 md:mb-2">Next · {formatDropLabel(drop)}</Eyebrow>
          <h2 className="font-serif text-[44px] leading-[1.1] font-normal tracking-tight md:text-4xl md:leading-10">
            Opens {formatDropTime(new Date(drop.opensAt))}.
          </h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted md:mt-3 md:text-xs">
            {description}
          </p>
        </div>
        <EmailSignupForm
          variant="light"
          label="Email"
          className="order-last md:order-none md:max-w-sm"
        />
        <ul className="grid grid-cols-2 gap-3 md:hidden">
          {previews.slice(0, 2).map((asset, index) => (
            <li key={`${index}-${asset.src}`}>
              <Media asset={asset} className="aspect-[7/8]" />
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-8 hidden grid-cols-2 gap-4 md:grid lg:grid-cols-4">
        {previews.map((asset, index) => (
          <li key={`${index}-${asset.src}`}>
            <Media asset={asset} className="aspect-[4/3]" />
          </li>
        ))}
      </ul>
    </Section>
  )
}
