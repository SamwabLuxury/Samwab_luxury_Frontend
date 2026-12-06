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
  description = 'People on the list see every piece a day early, and get first refusal on anything that comes back to the vault.',
}: NextDropSectionProps) {
  return (
    <Section tone="sand" spacing="sm">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Eyebrow className="mb-2">Next · {formatDropLabel(drop)}</Eyebrow>
          <h2 className="font-serif text-3xl font-normal tracking-tight md:text-4xl">
            Opens {formatDropTime(new Date(drop.opensAt))}.
          </h2>
          <p className="mt-3 max-w-lg text-xs text-muted">{description}</p>
        </div>
        <EmailSignupForm variant="light" label="Email" className="md:max-w-sm" />
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {previews.map((asset, index) => (
          <li key={`${index}-${asset.src}`}>
            <Media asset={asset} className="aspect-[4/3]" />
          </li>
        ))}
      </ul>
    </Section>
  )
}
