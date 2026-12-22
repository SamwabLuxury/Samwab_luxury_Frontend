import { Link, useNavigate } from '@/shared/router'
import { getProduct, ProductRail, recentlyViewedIds } from '@/features/catalog'
import { routes } from '@/shared/config'
import { pluralize } from '@/shared/lib/text'
import { buttonStyles, Container } from '@/shared/ui'
import { BagLineItem } from '../components/BagLineItem'
import { BagSummary } from '../components/BagSummary'
import { SavedForLater } from '../components/SavedForLater'
import { atAgreedPrices, type AgreedPrices } from '../lib/agreedPrices'
import { useBag } from '../model/useBag'

/** Placeholder pieces only: there is no "recently viewed" in the API, so it is left out there. */
const recentlyViewed =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? [] : recentlyViewedIds.map((id) => getProduct(id))

/** `agreed` (F35): her accepted offers, given by the site so the bag needn't know about offers. */
export function BagPage({ agreed }: { agreed?: AgreedPrices | undefined } = {}) {
  const bag = useBag()
  const priced = atAgreedPrices(bag.items, agreed)
  const navigate = useNavigate()
  const isEmpty = bag.count === 0

  return (
    <Container className="py-14 md:py-16">
      <div className="flex items-baseline gap-4">
        <h1 className="font-serif text-5xl font-normal tracking-tight">Your bag</h1>
        <span className="font-mono text-[11px] text-muted">{pluralize(bag.count, 'piece')}</span>
      </div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
        <div>
          {isEmpty ? (
            <div className="border-y border-line py-14">
              <p className="font-serif text-2xl">Your bag is empty.</p>
              <p className="mt-2 text-xs text-muted">
                Every piece is one of one. When something speaks to you, it waits here.
              </p>
              <Link to={routes.shop} className={buttonStyles({ size: 'sm', className: 'mt-6' })}>
                Browse the vault
              </Link>
            </div>
          ) : (
            <ul className="border-t border-line">
              {priced.items.map((product) => (
                <li key={product.id}>
                  <BagLineItem
                    product={product}
                    listedAt={priced.listedAt.get(product.id)}
                    onSaveForLater={() => bag.saveForLater(product.id)}
                    onRemove={() => bag.remove(product.id)}
                  />
                </li>
              ))}
            </ul>
          )}
          {bag.savedError && (
            <p role="alert" className="mt-6 text-[11px] text-danger">
              {bag.savedError}
            </p>
          )}
          <SavedForLater products={bag.saved} onMoveToBag={bag.moveToBag} />
        </div>

        {!isEmpty && (
          <aside className="lg:sticky lg:top-6">
            <BagSummary
              subtotal={priced.subtotal}
              onCheckout={(delivery) => navigate(routes.checkout, { state: { delivery } })}
            />
          </aside>
        )}
      </div>

      {recentlyViewed.length > 0 && (
        <ProductRail
          className="mt-16"
          title="Recently viewed · Still in the vault"
          products={recentlyViewed}
          seeAll={{ to: routes.shop }}
        />
      )}
    </Container>
  )
}
