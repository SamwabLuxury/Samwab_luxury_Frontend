import { accountLink } from '@/features/account'
import { routes } from '@/shared/config'
import { Link } from '@/shared/router'
import { buttonStyles, Eyebrow, imageAsset, Media, Section, TextLink } from '@/shared/ui'

const shelf = imageAsset(
  'home/vault-shelf.jpg',
  'Bags lined up on lit shelves in the vault',
  'stone',
)

/** What a member finds in her vault: only what the site already does. */
const inside = [
  {
    numeral: 'I',
    title: 'Your pieces',
    body: 'Every piece in your name, and where it is right now.',
  },
  {
    numeral: 'II',
    title: 'Their passports',
    body: 'Grade, checks and the custody record of each piece, kept with it for good.',
  },
  {
    numeral: 'III',
    title: 'Your orders',
    body: 'Payment, your courier’s pickup and tracking once a piece leaves the vault.',
  },
  {
    numeral: 'IV',
    title: 'Receipts and returns',
    body: 'Your receipts, and returns started within 12 hours of delivery.',
  },
] as const

/**
 * The Vault tab for a visitor who isn't signed in (the lead, 8 Dec): what her vault holds, and
 * Sign in or Create an account when she chooses. No dialog opens by itself.
 */
export function MyVaultPreview() {
  const here = routes.myVault
  const signIn = accountLink(here, 'sign-in', { from: here })
  const join = accountLink(here, 'join', { from: here })
  return (
    <Section spacing="sm">
      <div className="grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
        <Media
          asset={shelf}
          priority
          className="aspect-[4/3] overflow-hidden rounded-[3px] md:order-2 md:aspect-[4/5]"
          imageClassName="size-full object-cover"
        />
        <div>
          <Eyebrow tone="muted">Vault</Eyebrow>
          <h1 className="mt-3 font-serif text-[36px] leading-tight font-normal tracking-tight text-ink md:text-5xl">
            Everything you own here, in one place.
          </h1>
          <p className="mt-3 max-w-md text-[15px] text-muted md:text-sm">
            Sign in to see your pieces, their passports and your orders. New to Samwab? Your vault
            opens with your first piece.
          </p>

          <ul className="mt-8 divide-y divide-line border-y border-line">
            {inside.map((item) => (
              <li key={item.title} className="flex gap-4 py-4">
                <span aria-hidden="true" className="w-7 shrink-0 font-serif text-lg text-gold-deep">
                  {item.numeral}
                </span>
                <div>
                  <h2 className="font-serif text-xl text-ink">{item.title}</h2>
                  <p className="mt-1 text-[13px] text-muted">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to={signIn.to}
              state={signIn.state}
              preventScrollReset
              className={buttonStyles({ size: 'lg', className: 'sm:px-8' })}
            >
              Sign in
            </Link>
            <Link
              to={join.to}
              state={join.state}
              preventScrollReset
              className={buttonStyles({ variant: 'outline', size: 'lg', className: 'sm:px-8' })}
            >
              Create an account
            </Link>
          </div>
          <TextLink to={routes.vault} arrow className="mt-6">
            How the vault works
          </TextLink>
        </div>
      </div>
    </Section>
  )
}
