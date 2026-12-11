import { accountLink, useSession } from '@/features/account'
import { routes } from '@/shared/config'
import { useInBrowser } from '@/shared/lib/useInBrowser'
import { Link } from '@/shared/router'
import { buttonStyles, Container, Eyebrow } from '@/shared/ui'

/**
 * "Sell with us" for everyone, signed in or not (the lead, 11 Dec). The look of Figma 15
 * "Sell with Samwab" (steps on the left, a card with the way in on the right; the card under
 * the steps on phones). The words follow the sell flow as built (E38–E44) and the terms a seller
 * signs (`going_live.AGREEMENT_POINTS`), and promise nothing the site doesn't do.
 */
const STEPS = [
  {
    title: 'Photograph it at home',
    body: 'A short guide shows each angle we need, from the hardware to the date code.',
  },
  {
    title: 'We check it and suggest a price',
    body: 'Our team reviews your photos, usually within an hour, and suggests a price range from recent sales.',
  },
  {
    title: 'You list it at your price',
    body: 'You choose the asking price, and a lowest price buyers never see. It is listed as checked by Samwab.',
  },
  {
    title: 'It sells, and you’re paid',
    body: 'Buyers make offers; you see what you’d receive before you accept. You ship with an independent courier and are paid once the buyer’s return window ends.',
  },
] as const

const NEEDS = [
  { title: 'A Samwab account', body: 'The one you buy with · email confirmed' },
  { title: 'Your bag and your phone', body: 'Good daylight · about 10 minutes of photos' },
  { title: 'Your signature', body: 'On our consignment agreement, when you list' },
] as const

export function SellWithUsPage() {
  return (
    <Container className="grid items-start gap-8 pt-8 pb-16 md:gap-10 md:pt-14 md:pb-24 lg:grid-cols-[minmax(0,1fr)_366px] lg:gap-16">
      <div>
        <Eyebrow>Selling · same account</Eyebrow>
        <h1 className="mt-3 font-serif text-[34px] leading-[1.05] font-normal tracking-tight text-ink md:text-5xl">
          Sell a piece you own
        </h1>
        <p className="mt-4 max-w-[34rem] text-[16px] leading-relaxed text-ink/80 md:text-[15px]">
          One account to buy and to sell. Photograph your bag at home; we check it, suggest a price,
          and list it for you.
        </p>
        <ol className="mt-6 max-w-[34rem] divide-y divide-line border-y border-line md:mt-8">
          {STEPS.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[32px_minmax(0,1fr)] py-4 md:py-5">
              <span className="pt-0.5 font-mono text-[13px] text-gold-deep">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>
                <span className="block text-[16px] text-ink md:text-[15px]">{step.title}</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-muted md:text-[13px]">
                  {step.body}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <aside
        aria-labelledby="sell-needs"
        className="border border-ink/60 bg-white p-5 md:p-7 lg:sticky lg:top-28"
      >
        <h2 id="sell-needs" className="font-serif text-[22px] text-ink md:text-2xl">
          What you need
        </h2>
        <ol className="mt-3 divide-y divide-line border-y border-line">
          {NEEDS.map((need, index) => (
            <li key={need.title} className="grid grid-cols-[22px_minmax(0,1fr)] py-3.5">
              <span className="font-mono text-[13px] text-muted">{index + 1}</span>
              <span>
                <span className="block text-[15px] text-ink md:text-[14px]">{need.title}</span>
                <span className="mt-0.5 block text-[13px] text-muted md:text-[12px]">
                  {need.body}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <WayIn />
        <p className="mt-4 text-[13px] leading-relaxed text-muted md:text-[12px]">
          Our fee comes out of the sale price; you see what you’d receive before you list. A 5% fee
          applies only if a sale fails through your fault.
        </p>
      </aside>
    </Container>
  )
}

/** Signed out: join or sign in, over this page. Signed in: start selling, or the desk. */
function WayIn() {
  const inBrowser = useInBrowser()
  const { user } = useSession()
  const page = routes.sellWithUs
  // The server and the browser's first render agree: the signed-out version, until we know.
  const member = inBrowser ? user : null
  if (member?.roles.selling.enabled) {
    return (
      <Link to={routes.sell} className={buttonStyles({ className: 'mt-5 h-12 w-full' })}>
        Go to your desk
      </Link>
    )
  }
  if (member) {
    return (
      <Link to={routes.becomeSeller} className={buttonStyles({ className: 'mt-5 h-12 w-full' })}>
        Start selling
      </Link>
    )
  }
  const join = accountLink(page, 'join')
  const signIn = accountLink(page, 'sign-in')
  return (
    <>
      <Link
        to={join.to}
        state={join.state}
        className={buttonStyles({ className: 'mt-5 h-12 w-full' })}
      >
        Create an account
      </Link>
      <p className="mt-3 text-center text-[14px] text-muted md:text-[13px]">
        Already with us?{' '}
        <Link
          to={signIn.to}
          state={signIn.state}
          className="text-ink underline underline-offset-4 hover:text-muted"
        >
          Sign in
        </Link>
      </p>
    </>
  )
}
