import { useState, type FormEvent } from 'react'
import { Link, Navigate, notFound, useParams } from '@/shared/router'
import { getProduct, ProductCard } from '@/features/catalog'
import { ConsentSwitches, PublishedTexts } from '@/features/legal'
import { joinMailingList } from '@/features/newsletter'
import { isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import {
  Button,
  Card,
  Field,
  imageAsset,
  ImageBanner,
  Media,
  Section,
  SelectInput,
  TextInput,
  TextLink,
} from '@/shared/ui'
import { journalArticles, policies, vaultPage } from '../data/site.content'
import {
  checkedServices,
  serviceState,
  useSiteStatus,
  type ServiceState,
} from '../model/siteStatus'

/** The Vault: where every piece waits. */
export function VaultPage() {
  return (
    <>
      <ImageBanner
        size="banner"
        image={vaultPage.image}
        eyebrow="The vault"
        title="Where every piece waits."
      >
        <p className="mt-3 max-w-md text-xs text-white/85">
          Vault 1 is where pieces are received, checked and kept insured, until they go to their
          next owner.
        </p>
      </ImageBanner>
      <Section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {vaultPage.cards.map((card) => (
            <li key={card.title}>
              <Card className="h-full p-5">
                <h2 className="font-serif text-xl">{card.title}</h2>
                <p className="mt-1 text-[11px] text-muted">{card.body}</p>
                <TextLink to={card.link.to} className="mt-3">
                  {card.link.label}
                </TextLink>
              </Card>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[10px] text-muted">{vaultPage.note}</p>
      </Section>
    </>
  )
}

/** /journal opens the latest article until there are enough for an index. */
export function JournalIndexPage() {
  const latest = journalArticles[0]
  return latest ? <Navigate to={paths.journalArticle(latest.slug)} replace /> : null
}

export function JournalArticlePage() {
  const { slug = '' } = useParams()
  const article = journalArticles.find((candidate) => candidate.slug === slug)
  if (!article) notFound()

  return (
    <>
      <ImageBanner
        size="banner"
        image={article.image}
        eyebrow={article.eyebrow}
        title={article.title}
      >
        <p className="mt-3 max-w-md text-xs text-white/85">{article.intro}</p>
      </ImageBanner>
      <Section>
        <article className="mx-auto max-w-xl">
          <p className="text-[10px] text-muted">{article.byline}</p>
          <p className="mt-3 text-sm leading-relaxed text-ink">{article.lead}</p>
          <figure className="mt-6">
            <Media asset={article.figure.image} className="aspect-[3/2]" />
            <figcaption className="mt-1.5 text-[10px] text-muted">
              {article.figure.caption}
            </figcaption>
          </figure>
          {article.sections.map((section) => (
            <section key={section.heading} className="mt-6">
              <h2 className="font-serif text-2xl">{section.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/85">{section.body}</p>
            </section>
          ))}
          {article.gallery && article.gallery.length > 0 && (
            <ul className="mt-8 grid grid-cols-3 gap-2">
              {article.gallery.map((image, index) => (
                <li key={`${index}-${image.src}`}>
                  <Media asset={image} className="aspect-[4/5]" />
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 max-w-[220px]">
            <ProductCard product={getProduct(article.featuredPieceId)} />
          </div>
        </article>
      </Section>
    </>
  )
}

export function TermsPage() {
  return (
    <>
      <ImageBanner
        size="banner"
        image={imageAsset('home/birkin-black-croc.jpg', 'A black crocodile Birkin', 'wine')}
        eyebrow="Trust centre"
        title="Terms and policies."
      >
        <p className="mt-3 max-w-md text-xs text-white/85">
          The agreements behind every sale, in full. Short summaries first; the full text is one tap
          away.
        </p>
      </ImageBanner>
      <Section>
        {/* The published texts once the owners' wording is in; until then, the summaries. */}
        <PublishedTexts
          fallback={
            <ul className="divide-y divide-line border-y border-line">
              {policies.map((policy) => (
                <li
                  key={policy.title}
                  className="grid items-center gap-2 py-4 md:grid-cols-[1fr_auto_auto] md:gap-8"
                >
                  <span>
                    <span className="block font-serif text-xl">{policy.title}</span>
                    <span className="block text-[11px] text-muted">{policy.body}</span>
                  </span>
                  <span className="text-[10px] text-muted">Last updated · to be confirmed</span>
                  <TextLink to={routes.concierge}>Read</TextLink>
                </li>
              ))}
            </ul>
          }
        />
        <ConsentSwitches />
      </Section>
    </>
  )
}

const referralOptions = ['Instagram', 'TikTok', 'eBay', 'Whatnot', 'WhatsApp', 'A friend'].map(
  (label) => ({
    value: label.toLowerCase(),
    label,
  }),
)

export function JoinListPage() {
  const [joined, setJoined] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = new FormData(event.currentTarget).get('email')
    if (typeof email !== 'string') return
    setBusy(true)
    setError(null)
    try {
      await joinMailingList(email, 'join-page')
      setJoined(true)
    } catch (caught) {
      setError(isApiError(caught) ? caught.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <ImageBanner
        size="banner"
        image={imageAsset('home/birkin-red-togo.jpg', 'A red Birkin with gold hardware', 'mist')}
        eyebrow="The list"
        title="See every drop 24 hours early."
      >
        <p className="mt-3 max-w-md text-xs text-white/85">
          One email a week, and a WhatsApp message when a drop opens. No offers, no discounts, just
          the pieces.
        </p>
      </ImageBanner>
      <Section>
        {joined ? (
          <p role="status" className="mx-auto max-w-md text-center font-serif text-2xl">
            Check your email to confirm. Once you do, we’ll write before the doors open.
          </p>
        ) : (
          <form onSubmit={(event) => void join(event)} className="mx-auto max-w-md space-y-4">
            <Field label="Email" error={error ?? undefined}>
              <TextInput
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </Field>
            <Field label="WhatsApp (optional)">
              <TextInput type="tel" autoComplete="tel" placeholder="+1 ···" />
            </Field>
            <Field label="How did you hear about us? (optional)">
              <SelectInput options={referralOptions} placeholder="Choose one" defaultValue="" />
            </Field>
            <label className="flex items-center gap-2 text-[11px] text-ink">
              <input type="checkbox" required className="size-4 accent-espresso" />
              Yes, email and message me about drops. I can stop any time.
            </label>
            <Button type="submit" disabled={busy} className="h-11 w-full">
              {busy ? 'Joining…' : 'Join the list'}
            </Button>
          </form>
        )}
      </Section>
    </>
  )
}

const stateWords: Record<ServiceState, string> = {
  working: 'Working',
  down: 'Down',
  not_set_up: 'Not set up yet',
  not_answering: 'Not answering',
  checking: 'Checking…',
}

/** F36 (E69): what is actually working, checked by the server at most once a minute. */
export function StatusPage() {
  const query = useSiteStatus()
  const failed = query.status === 'error'
  const rows = checkedServices.map((service) => ({
    name: service.name,
    state: serviceState(service.needs, query.data, failed),
  }))
  const working = rows.filter((row) => row.state === 'working').length
  const checked = query.data
    ? new Date(query.data.checked_at).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      })
    : null
  return (
    <>
      <section className="bg-espresso py-16 text-center text-cream">
        <p className="font-serif text-7xl leading-none text-gold">
          {query.data || failed ? `${working}/${rows.length}` : '…'}
        </p>
        <p role="status" className="mt-2 font-mono text-[10px] text-cream/70">
          {failed
            ? 'Our server isn’t answering right now'
            : checked
              ? `services working · checked ${checked}`
              : 'Checking…'}
        </p>
      </section>
      <Section>
        <ul className="mx-auto max-w-3xl divide-y divide-line border-y border-line text-xs">
          {rows.map((row) => (
            <li key={row.name} className="flex justify-between py-3.5">
              <span className="text-ink">{row.name}</span>
              <span
                className={
                  row.state === 'working' || row.state === 'checking' ? 'text-muted' : 'text-ink'
                }
              >
                {row.state === 'down' || row.state === 'not_answering' ? (
                  <span
                    aria-hidden
                    className="mr-2 inline-block size-1.5 rounded-full bg-danger align-middle"
                  />
                ) : null}
                {stateWords[row.state]}
              </span>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-4 max-w-3xl text-[11px] text-muted">
          Rather talk to someone?{' '}
          <Link to={routes.concierge} className="text-ink underline underline-offset-4">
            Message the concierge on WhatsApp
          </Link>
        </p>
      </Section>
    </>
  )
}
