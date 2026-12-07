import type { ReactNode } from 'react'
import { Link } from '@/shared/router'
import { paths } from '@/shared/config'
import { ImageBanner, Section } from '@/shared/ui'
import { trustTopics, type TrustTopic } from '../data/topics'

interface TrustPageShellProps {
  topic: TrustTopic
  children: ReactNode
}

/** Shared frame for trust centre pages: hero, the page's content, links to the other topics. */
export function TrustPageShell({ topic, children }: TrustPageShellProps) {
  const others = trustTopics.filter((other) => other.id !== topic.id)

  return (
    <>
      <ImageBanner size="banner" image={topic.image} eyebrow="Trust centre" title={topic.title}>
        <p className="mt-3 max-w-md text-xs text-white/85">{topic.intro}</p>
      </ImageBanner>

      {children}

      <Section>
        <h2 className="font-serif text-3xl font-normal tracking-tight">
          More from the trust centre
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((other) => (
            <li key={other.id}>
              <Link
                to={paths.trust(other.id)}
                className="block h-full rounded-[3px] border border-line bg-white p-4 transition-colors hover:border-ink/40"
              >
                <span className="block font-serif text-xl text-ink">{other.name}</span>
                <span className="mt-1 block text-[11px] text-muted">{other.teaser}</span>
                <span className="mt-3 block text-[11px] text-ink underline underline-offset-4">
                  Read →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
