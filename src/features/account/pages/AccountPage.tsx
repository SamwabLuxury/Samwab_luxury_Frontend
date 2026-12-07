import { Link } from '@/shared/router'
import { routes } from '@/shared/config'
import { Eyebrow, Section, TextLink } from '@/shared/ui'
import { AddressBook } from '../components/AddressBook'
import { useSession } from '../model/useSession'

/** "Your account": who she is, and her delivery addresses. */
export function AccountPage() {
  const { user } = useSession()
  if (!user) return null

  return (
    <Section spacing="sm">
      <div className="mx-auto max-w-2xl">
        <Eyebrow tone="muted">Your account</Eyebrow>
        <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight">{user.name}</h1>
        <p className="mt-1 text-xs text-muted">{user.email}</p>

        <h2 className="mt-10 font-serif text-2xl">Delivery addresses</h2>
        <p className="mt-1 mb-4 text-[11px] text-muted">
          Checkout delivers to your default address. Changing or removing one never changes an order
          you’ve already placed.
        </p>
        <AddressBook />

        <p className="mt-10 text-[11px] text-muted">
          Your pieces are in <TextLink to={routes.myVault}>My Vault</TextLink>.{' '}
          <Link to={routes.shop} className="underline underline-offset-2">
            Back to the shop
          </Link>
        </p>
      </div>
    </Section>
  )
}
