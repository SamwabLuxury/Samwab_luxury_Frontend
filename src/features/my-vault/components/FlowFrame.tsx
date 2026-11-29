import type { ReactNode } from 'react'
import type { Product } from '@/features/catalog'
import { Section, TextButton, TextLink } from '@/shared/ui'
import { HoldingHeader } from './HoldingHeader'

interface FlowFrameProps {
  product?: Product
  detail?: string
  /** Top-right link or button, e.g. "Back to My Vault" or "Back". */
  back?: { label: string; to?: string; onClick?: () => void }
  /** Small mono line above the title, e.g. "Question 1 of 3 · 23 h left to answer". */
  step: string
  title: string
  intro?: ReactNode
  children?: ReactNode
}

/** One focused step of a member flow (verify, return): piece, step, question, answers. */
export function FlowFrame({
  product,
  detail = '',
  back,
  step,
  title,
  intro,
  children,
}: FlowFrameProps) {
  return (
    <Section spacing="lg">
      <div className="mx-auto max-w-xl">
        {(product || back) && (
          <div className="flex items-start justify-between gap-4">
            {product ? <HoldingHeader product={product} detail={detail} /> : <span />}
            {back &&
              (back.to ? (
                <TextLink to={back.to}>{back.label}</TextLink>
              ) : (
                <TextButton onClick={back.onClick}>{back.label}</TextButton>
              ))}
          </div>
        )}
        <p className="mt-6 font-mono text-[10px] text-gold">{step}</p>
        <h1 className="mt-2 font-serif text-4xl leading-tight font-normal tracking-tight md:text-5xl">
          {title}
        </h1>
        {intro && <div className="mt-3 text-xs leading-relaxed text-ink/80">{intro}</div>}
        <div className="mt-6">{children}</div>
      </div>
    </Section>
  )
}
