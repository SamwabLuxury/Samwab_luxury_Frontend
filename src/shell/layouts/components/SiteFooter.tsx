import { useId, type FormEvent } from 'react'
import { Link, useNavigate } from '@/shared/router'
import { EmailSignupForm } from '@/features/newsletter'
import { env, footerNavigation, routes } from '@/shared/config'
import { ArrowRightIcon, Container, Monogram, NumberedAccordion, Wordmark } from '@/shared/ui'

const currentYear = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="bg-espresso text-cream">
      <PhoneFooter />
      <DesktopFooter />
    </footer>
  )
}

/** Figma 01/02 · mobile: check a passport, the link groups folded, where we ship. */
function PhoneFooter() {
  const navigate = useNavigate()
  const fieldId = useId()

  // Works before the page's code has loaded too: the form itself goes to /verify?n=…
  function checkPassport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const number = String(new FormData(event.currentTarget).get('n') ?? '').trim()
    navigate(number ? `${routes.verify}?n=${encodeURIComponent(number)}` : routes.verify)
  }

  const groups = [
    ...footerNavigation.map((column) => ({
      id: column.title,
      title: column.title,
      content: (
        <ul>
          {column.links.map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                className="flex min-h-11 items-center text-[15px] text-cream/75 hover:text-cream"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      ),
    })),
    {
      id: 'list',
      title: 'The list',
      content: (
        <>
          <p>Every drop, 24 hours early. One email a week.</p>
          <EmailSignupForm
            variant="footer"
            placeholder="Email address"
            buttonLabel="Join"
            className="mt-4"
          />
        </>
      ),
    },
  ]

  return (
    <div className="px-4 pt-10 pb-8 md:hidden">
      <form action={routes.verify} method="get" onSubmit={checkPassport}>
        <label htmlFor={fieldId} className="text-[13px] tracking-[0.14em] text-cream/80 uppercase">
          Check a passport
        </label>
        <div className="mt-3 flex h-12 items-center rounded-[3px] border border-cream/80">
          <input
            id={fieldId}
            name="n"
            inputMode="text"
            autoComplete="off"
            placeholder="Passport Nº, e.g. 0042 17"
            className="h-full min-w-0 flex-1 bg-transparent px-4 text-[15px] text-cream placeholder:text-cream/60 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Check this passport"
            className="flex size-12 shrink-0 items-center justify-center text-cream"
          >
            <ArrowRightIcon className="size-5" />
          </button>
        </div>
      </form>

      <NumberedAccordion tone="dark" headingLevel="h2" className="mt-6" items={groups} />

      <p className="flex min-h-14 items-center justify-between border-b border-cream/80 text-[15px]">
        <span className="text-cream/70">Shipping to</span>
        {/* United States only, prices in USD (owners, 7 Dec 2026). */}
        <span className="text-cream">United States · USD</span>
      </p>

      <div className="mt-8 text-center">
        <Wordmark className="text-lg" />
        <p className="mt-4 text-[13px] text-cream/70">
          © {currentYear} {env.appName} Luxury ·{' '}
          <Link to={routes.terms} className="inline-flex min-h-11 items-center hover:text-cream">
            Terms · Privacy
          </Link>
        </p>
        <p className="text-[13px] text-cream/70">
          Not affiliated with any house whose pieces we sell.
        </p>
      </div>
    </div>
  )
}

function DesktopFooter() {
  return (
    <div className="hidden md:block">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1.1fr_1fr_1.3fr]">
        <div>
          <div className="flex items-center gap-3">
            <Monogram className="text-cream/80" />
            <span aria-hidden className="h-7 w-px bg-cream/25" />
            <Wordmark className="text-lg" />
          </div>
          <p className="mt-4 max-w-55 text-micro text-cream/60">
            Pre-owned luxury you can check for yourself.
          </p>
        </div>

        {footerNavigation.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-micro font-medium text-cream">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-micro text-cream/60 hover:text-cream">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div id="list">
          <h2 className="text-micro font-medium text-cream">The list</h2>
          <p className="mt-3 text-micro text-cream/60">
            Every drop, 24 hours early. One email a week.
          </p>
          <EmailSignupForm
            variant="footer"
            placeholder="Email address"
            buttonLabel="Join"
            className="mt-4"
          />
        </div>
      </Container>

      <div className="border-t border-gold/25">
        <Container className="flex flex-col gap-2 py-4 text-micro text-cream/50 md:flex-row md:items-center md:justify-between">
          <p>
            {env.appName} Luxury is not affiliated with any house whose pieces we sell. Passports
            only open on samwabluxury.com.
          </p>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {/* Every price is in US dollars; pieces are kept in Illinois (owners, 5 Dec 2026). */}
            <li>Prices in USD · Kept in Illinois, USA</li>
            <li>
              <Link to={routes.terms} className="hover:text-cream">
                Terms · Privacy
              </Link>
            </li>
            <li>© {currentYear}</li>
          </ul>
        </Container>
      </div>
    </div>
  )
}
