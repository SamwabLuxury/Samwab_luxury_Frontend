import { accountLink, useSession } from '@/features/account'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { useInBrowser } from '@/shared/lib/useInBrowser'
import { Link } from '@/shared/router'
import { buttonStyles, Container } from '@/shared/ui'
import { SELLING_STEPS } from '../data/selling'

const ROMAN = ['I', 'II', 'III', 'IV'] as const
const mono = 'font-mono text-[12px] tracking-[0.12em] uppercase md:text-[11px]'
const linkStyle =
  'text-[15px] text-ink underline underline-offset-4 hover:text-muted md:text-[14px]'

/**
 * S1 "Sell entry" (Figma 14 · Sell · Phase 2): selling explained, with the way in for where she
 * stands: signed out, email not confirmed, or ready to start. Rendered on the server (the
 * signed-out version) so search engines read it; the browser then shows hers.
 */
export function SellWithUsPage() {
  return (
    <Container className="grid items-start gap-10 pt-10 pb-16 md:pt-14 md:pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,544px)] lg:gap-16 xl:gap-[88px]">
      <div className="max-w-[600px]">
        <p className={cn(mono, 'text-gold-deep')}>Sell with Samwab</p>
        <h1 className="mt-5 font-serif text-[40px] leading-[1.08] font-normal tracking-tight text-ink md:mt-7 md:text-[56px]">
          Sell your bag with Samwab.
        </h1>
        <p className="mt-5 text-[16px] leading-relaxed text-ink/80 md:mt-7 md:text-[17px]">
          Photograph it, we check it, you set the price. Buyers see that Samwab has checked it, so
          it sells with confidence.
        </p>
        <WayIn />
        <p className="mt-5 text-[13px] text-muted md:text-[12px]">
          Bags only for now. Watches and jewellery are coming.
        </p>
      </div>

      <section aria-labelledby="how-selling-works" className="bg-sand px-5 py-6 md:px-9 md:py-8">
        <h2 id="how-selling-works" className={cn(mono, 'text-ink')}>
          How selling works
        </h2>
        <ol className="mt-3">
          {SELLING_STEPS.map((step, index) => (
            <li
              key={step.title}
              id={index === 2 ? 'fees' : undefined}
              className="grid grid-cols-[48px_minmax(0,1fr)] border-b border-ink/10 py-4 last:border-b-0"
            >
              <span aria-hidden className="font-serif text-[24px] leading-none text-gold">
                {ROMAN[index]}
              </span>
              <span>
                <span className="block text-[16px] text-ink md:text-[15px]">{step.title}</span>
                <span className="mt-1.5 block text-[14px] leading-relaxed text-muted md:text-[13px]">
                  {step.body}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </Container>
  )
}

/** Where she stands, in one line, and the way in from there (S1 states 1, 2 and 4). */
function WayIn() {
  const inBrowser = useInBrowser()
  const { user } = useSession()
  // The server and the browser's first render agree: the signed-out version, until we know.
  const member = inBrowser ? user : null
  const page = routes.sellWithUs

  if (!member) {
    const join = accountLink(page, 'join')
    const signIn = accountLink(page, 'sign-in')
    return (
      <Way line="You need a Samwab account to sell. It takes a minute.">
        <Link to={signIn.to} state={signIn.state} className={buttonStyles({ className: 'h-12' })}>
          Sign in to start
        </Link>
        <Link to={join.to} state={join.state} className={linkStyle}>
          Create an account
        </Link>
      </Way>
    )
  }
  if (!member.emailVerified) {
    return (
      <Way line="Confirm your email first. We sent you a 6-digit code when you joined.">
        <Link to={routes.myVault} className={buttonStyles({ className: 'h-12' })}>
          Confirm your email
        </Link>
      </Way>
    )
  }
  return (
    <Way line="You’re all set. We save your draft as you go, so you can stop and come back.">
      <Link to={routes.sellNew} className={buttonStyles({ className: 'h-12' })}>
        Start selling
      </Link>
      <a href="#fees" className={linkStyle}>
        How fees work
      </a>
    </Way>
  )
}

function Way({ line, children }: { line: string; children: React.ReactNode }) {
  return (
    <div className="mt-8 md:mt-10">
      <p className="text-[16px] text-ink md:text-[15px]">{line}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">{children}</div>
    </div>
  )
}
