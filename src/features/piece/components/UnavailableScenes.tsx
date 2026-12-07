import { Link } from '@/shared/router'
import { ProductGrid, products, type Product } from '@/features/catalog'
import { findDropOf, formatDropLabel } from '@/features/drops'
import { routes } from '@/shared/config'
import { buttonStyles, ErrorScene, Section, TextLink } from '@/shared/ui'

const SUGGESTIONS = 3
const concierge = (
  <>
    Rather talk to someone?{' '}
    <TextLink to={routes.concierge} className="text-[10px] text-white decoration-white/50">
      Message the concierge on WhatsApp
    </TextLink>
  </>
)
const shortName = (product: Product) => product.name.split(',')[0]

/** "Sold.": the piece has gone, its passport stays public, and here's what's in the vault. */
export function SoldScene({ product }: { product: Product }) {
  const drop = findDropOf(product.id)
  const available = products
    .filter((other) => other.status === 'available' && other.id !== product.id)
    .slice(0, SUGGESTIONS)

  return (
    <>
      <ErrorScene
        image={product.image}
        word="Sold."
        title={`The ${shortName(product)} has found a home.`}
        body={`Nº ${product.passportNumber}${drop ? ` · ${formatDropLabel(drop)}` : ''}. Its passport stays public.`}
        actions={
          <>
            <Link
              to={`${routes.verify}?n=${product.passportNumber.replace(/\D/g, '')}`}
              className={buttonStyles({ variant: 'outline-light', size: 'sm' })}
            >
              See its passport
            </Link>
            <TextLink to={routes.shop} className="text-[11px] text-white decoration-white/50">
              Shop the vault
            </TextLink>
          </>
        }
        note={concierge}
      />
      <Section>
        <h2 className="font-serif text-2xl">In the vault now</h2>
        <div className="mt-5">
          <ProductGrid products={available} />
        </div>
      </Section>
    </>
  )
}

/** "Abroad.": the piece can't be delivered to the visitor's country. */
export function AbroadScene({ product, country }: { product: Product; country: string }) {
  return (
    <ErrorScene
      image={product.image}
      word="Abroad."
      title={`Not available for delivery to ${country}.`}
      body={`This ${shortName(product)} is held outside ${country}, and we don’t ship pieces into the country.`}
      actions={
        <>
          <Link to={routes.shop} className={buttonStyles({ variant: 'outline-light', size: 'sm' })}>
            See pieces held in {country}
          </Link>
          <TextLink to={routes.shop} className="text-[11px] text-white decoration-white/50">
            Shop the vault
          </TextLink>
        </>
      }
      note={concierge}
    />
  )
}
