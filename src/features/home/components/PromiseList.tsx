import { Link } from '@/shared/router'
import { Eyebrow, Media, NumberedAccordion, type MediaAsset } from '@/shared/ui'

export interface PromiseStep {
  id: string
  title: string
  body: string
}

interface PromiseListProps {
  title: string
  image: MediaAsset
  steps: readonly PromiseStep[]
  link: { label: string; to: string }
  className?: string
}

/** "Our promise" on phones (Figma 01 · mobile): a photograph, the promise, its five steps. */
export function PromiseList({ title, image, steps, link, className }: PromiseListProps) {
  return (
    <section aria-labelledby="promise-heading" className={className}>
      <div className="px-4 pt-12 pb-14">
        <Media asset={image} className="aspect-[6/5]" />
        <Eyebrow className="mt-6">Our promise</Eyebrow>
        <h2
          id="promise-heading"
          className="mt-4 font-serif text-[44px] leading-[1.08] font-normal tracking-tight"
        >
          {title}
        </h2>
        <NumberedAccordion
          className="mt-6"
          defaultOpenId={steps[0]?.id}
          items={steps.map((step) => ({ id: step.id, title: step.title, content: step.body }))}
        />
        <Link
          to={link.to}
          className="mt-6 inline-flex min-h-11 items-center text-[15px] text-ink underline underline-offset-4"
        >
          {link.label}
        </Link>
      </div>
    </section>
  )
}
