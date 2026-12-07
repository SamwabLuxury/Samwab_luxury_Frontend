import { Link } from '@/shared/router'
import { EmailSignupForm } from '@/features/newsletter'
import { env, footerNavigation, routes } from '@/shared/config'
import { Container, Monogram, Wordmark } from '@/shared/ui'

const currentYear = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="bg-espresso text-cream">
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
    </footer>
  )
}
