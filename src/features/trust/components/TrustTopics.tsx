import { Link } from '@/shared/router'
import { routes } from '@/shared/config'
import { padNumber } from '@/shared/lib/text'
import {
  buttonStyles,
  Card,
  Eyebrow,
  imageAsset,
  Media,
  Seal,
  Section,
  TextLink,
} from '@/shared/ui'
import { checkAreas, checkSteps, grades, officialChannels, returnSteps } from '../data/topics'

const heading = 'font-serif text-3xl font-normal tracking-tight'

export function HowWeCheckTopic() {
  return (
    <>
      <Section>
        <h2 className={heading}>What happens, in order</h2>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {checkSteps.map((step, index) => (
            <li key={step.title}>
              <Media asset={step.image} className="aspect-[4/3]" />
              <p className="mt-2 font-mono text-[9px] text-gold">{padNumber(index + 1)}</p>
              <h3 className="font-serif text-xl">{step.title}</h3>
              <p className="text-[11px] text-muted">{step.body}</p>
            </li>
          ))}
          <li>
            <Card tone="sand" className="flex h-full flex-col p-5">
              <h3 className="font-serif text-xl">What we don’t publish</h3>
              <p className="mt-2 text-[11px] text-ink/80">
                The exact checks. Publishing them would only help people copy pieces. If you want
                more detail about a piece, ask and we’ll show you what we can.
              </p>
              <TextLink to={routes.concierge} className="mt-3">
                Ask the concierge
              </TextLink>
            </Card>
          </li>
        </ol>
      </Section>

      <Section spacing="sm">
        <h2 className={heading}>What we look at, broadly</h2>
        <dl className="mt-6 grid border-t border-line sm:grid-cols-3">
          {checkAreas.map((area) => (
            <div
              key={area.title}
              className="border-b border-line py-4 sm:border-r sm:px-4 sm:[&:nth-child(3n)]:border-r-0 sm:[&:nth-child(3n+1)]:pl-0"
            >
              <dt className="font-serif text-lg">{area.title}</dt>
              <dd className="text-[11px] text-muted">{area.body}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section tone="espresso" className="text-center">
        <Eyebrow>Our promise</Eyebrow>
        <p className="mx-auto mt-3 max-w-2xl font-serif text-4xl leading-tight">
          If it’s ever found not to be genuine, you get every penny back.
        </p>
        <p className="mt-3 text-[11px] text-cream/70">No time limit. Bring the passport number.</p>
      </Section>
    </>
  )
}

export function GradingTopic() {
  return (
    <Section>
      <ol className="divide-y divide-line border-y border-line">
        {grades.map((grade) => (
          <li key={grade.name} className="grid items-center gap-5 py-5 md:grid-cols-[1fr_1.3fr]">
            <div className="flex items-center gap-4">
              <Seal caption="Grade" value={grade.name} size="md" />
              <div>
                <h3 className="font-serif text-2xl">{grade.name}</h3>
                <p className="text-[11px] text-muted">{grade.body}</p>
              </div>
            </div>
            <ul className="grid grid-cols-3 gap-2">
              {grade.images.map((path) => (
                <li key={path}>
                  <Media
                    asset={imageAsset(path, `${grade.name} example`, 'mist')}
                    className="aspect-[4/3]"
                  />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[10px] text-muted">Example photographs; each passport has its own.</p>
      <div className="mt-8 grid gap-6 border-t border-line pt-6 md:grid-cols-2 md:divide-x md:divide-line">
        <div>
          <h3 className="font-serif text-xl">Who grades it</h3>
          <p className="mt-1 text-[11px] text-muted">
            A trained Samwab reviewer grades every piece at Vault 1, and a second person approves it
            before it’s listed.
          </p>
        </div>
        <div className="md:pl-6">
          <h3 className="font-serif text-xl">If it arrives in a different grade</h3>
          <p className="mt-1 text-[11px] text-muted">
            For pieces we sell, our grade on the passport is final. If it comes in lower, you can
            take a lower price or cancel and be refunded.
          </p>
        </div>
      </div>
    </Section>
  )
}

export function ReturnsTopic() {
  const clocks = [
    {
      eyebrow: 'Changed your mind',
      title: '12 hours',
      body: 'From delivery. Send it back as it arrived, with your own courier, and we refund you once it’s checked at the vault.',
      link: { label: 'Start a return', to: routes.myVault },
    },
    {
      eyebrow: 'Not as described',
      title: '12 hours',
      body: 'From delivery. Tell us how it differs from its passport or its photographs; a person reads every claim, and if we agree we take it back and refund you in full.',
      link: { label: 'Report a problem', to: routes.myVault },
    },
  ]
  return (
    <Section>
      <div className="grid gap-4 md:grid-cols-2">
        {clocks.map((clock) => (
          <Card key={clock.eyebrow} className="p-6">
            <Eyebrow tone="muted">{clock.eyebrow}</Eyebrow>
            <p className="mt-2 font-serif text-4xl">{clock.title}</p>
            <p className="mt-2 text-[11px] text-muted">{clock.body}</p>
            <TextLink to={clock.link.to} className="mt-3">
              {clock.link.label}
            </TextLink>
          </Card>
        ))}
      </div>
      <h2 className={`${heading} mt-12`}>How to return</h2>
      <ol className="mt-5 grid border-t border-line sm:grid-cols-4">
        {returnSteps.map((step, index) => (
          <li
            key={step.title}
            className="border-b border-line py-4 sm:border-r sm:px-4 sm:first:pl-0 sm:last:border-r-0"
          >
            <p className="font-mono text-[9px] text-gold">{padNumber(index + 1)}</p>
            <h3 className="mt-1 font-serif text-lg">{step.title}</h3>
            <p className="text-[11px] text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 rounded-[2px] bg-sand/80 px-4 py-3 text-[11px] text-ink/80">
        Still being confirmed: who pays return shipping, and how long refunds take to reach your
        card.
      </p>
    </Section>
  )
}

export function ChannelsTopic() {
  return (
    <Section>
      <ul className="divide-y divide-line border-y border-line">
        {officialChannels.map((channel) => (
          <li
            key={channel.name}
            className="grid items-center gap-2 py-4 text-[11px] md:grid-cols-[140px_1fr_auto]"
          >
            <span className="text-muted">{channel.kind}</span>
            <span>
              <span className="block font-serif text-xl text-ink">{channel.name}</span>
              <span className="block text-muted">{channel.body}</span>
            </span>
            {'link' in channel ? (
              <TextLink to={routes.concierge}>{channel.status}</TextLink>
            ) : (
              <span className="text-muted">{channel.status}</span>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col gap-5 rounded-[3px] bg-espresso p-6 text-cream md:flex-row md:items-center md:justify-between">
        <div>
          <Eyebrow>How to spot a fake seller</Eyebrow>
          <ul className="mt-3 space-y-1 text-[11px] text-cream/85">
            <li>· A passport that opens anywhere but samwabluxury.com isn’t ours.</li>
            <li>· We never ask for your password or a security code in a message.</li>
            <li>· Prices far below recent sales are a warning sign, not a bargain.</li>
          </ul>
        </div>
        <Link to={routes.concierge} className={buttonStyles({ variant: 'light', size: 'sm' })}>
          Report a fake seller
        </Link>
      </div>
    </Section>
  )
}

export function NotAffiliatedTopic() {
  return (
    <Section>
      <p className="mx-auto max-w-3xl font-serif text-2xl leading-snug text-ink">
        Samwab Luxury is not affiliated with, endorsed by or connected to any of the houses whose
        pieces we sell. House names, model names and marks belong to their owners and are used only
        to describe the pieces accurately.
      </p>
      <div className="mx-auto mt-10 grid max-w-4xl gap-6 border-t border-line pt-6 md:grid-cols-2 md:divide-x md:divide-line">
        <div>
          <h3 className="font-serif text-xl">Why we say it on every page</h3>
          <p className="mt-1 text-[11px] text-muted">
            So no one mistakes a Samwab passport for a house certificate. Our checks are our own,
            and LegitApp’s.
          </p>
        </div>
        <div className="md:pl-6">
          <h3 className="font-serif text-xl">What it means for you</h3>
          <p className="mt-1 text-[11px] text-muted">
            A house may not service a piece bought from us the way it would one bought new. If you
            need servicing, ask the concierge and we’ll tell you what we know.
          </p>
        </div>
      </div>
    </Section>
  )
}
