import {
  Accordion,
  ArrowRightIcon,
  Eyebrow,
  Media,
  Section,
  TextLink,
  type MediaAsset,
} from '@/shared/ui'

export interface PromiseStep {
  id: string
  title: string
  body: string
}

interface AuthenticationSectionProps {
  eyebrow: string
  title: string
  steps: readonly PromiseStep[]
  image: MediaAsset
  link?: { label: string; to: string }
}

/** Photograph beside an expandable list of steps, e.g. "Checked before it reaches you". */
export function AuthenticationSection({
  eyebrow,
  title,
  steps,
  image,
  link,
}: AuthenticationSectionProps) {
  const items = steps.map((step) => ({
    id: step.id,
    title: step.title,
    content: step.body,
    marker: <ArrowRightIcon className="size-3 text-gold" />,
  }))

  return (
    <Section
      spacing="lg"
      containerClassName="grid items-center gap-10 md:grid-cols-[45fr_55fr] lg:gap-16"
    >
      <Media asset={image} className="aspect-[5/6]" />
      <div className="max-w-md">
        <Eyebrow className="mb-3">{eyebrow}</Eyebrow>
        <h2 className="font-serif text-3xl leading-tight font-normal tracking-tight md:text-[40px]">
          {title}
        </h2>
        <Accordion items={items} defaultOpenId={items[0]?.id} className="mt-6" />
        {link && (
          <TextLink to={link.to} className="mt-5 text-micro">
            {link.label}
          </TextLink>
        )}
      </div>
    </Section>
  )
}
