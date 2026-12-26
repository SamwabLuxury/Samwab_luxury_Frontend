import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from '@/shared/router'
import {
  AddressBook,
  AddressForm,
  formatAddress,
  useSession,
  VerifyEmailStep,
} from '@/features/account'
import { atAgreedPrices, useBag } from '@/features/bag'
import { useAcceptedOffers } from '@/features/offers'
import { getListing, type Product } from '@/features/catalog'
import { acceptAll, CHECKOUT_KINDS, pendingDocuments, useLegalDocuments } from '@/features/legal'
import { ApiError, isApiError, useQuery } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Button, Checkbox, Field, RadioCard, SelectInput, TextButton, TextLink } from '@/shared/ui'
import {
  deliveryChoicesKey,
  deliveryLine,
  getDeliveryChoices,
  pickChoice,
  toChoices,
  type DeliveryCode,
} from '../api/deliveryChoices'
import { toOrder } from '../api/mapOrder'
import {
  cancelOrder,
  placeOrder,
  type AcquisitionSource,
  type PlacedOrderDto,
} from '../api/ordersApi'
import { CardPayment } from '../components/CardPayment'
import { CheckoutStep } from '../components/CheckoutStep'
import { ConfirmItsYou, proofWays, type ProofWay } from '../components/ConfirmItsYou'
import { HoldCountdown } from '../components/HoldCountdown'
import { secondsUntil } from '../lib/countdown'
import { OrderSummaryPanel } from '../components/OrderSummaryPanel'
import { useOrders } from '../model/useOrders'
import type { Order, OrderTotals } from '../types'
import { splitStoredPending } from '../lib/pendingPayment'

const referralOptions: { value: AcquisitionSource; label: string }[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'ebay', label: 'eBay' },
  { value: 'whatnot', label: 'Whatnot' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'friend', label: 'A friend' },
  { value: 'search', label: 'A search engine' },
  { value: 'other', label: 'Somewhere else' },
]

/** An order waiting for its card, kept for this tab so "Back to payment" can resume it. */
interface PendingPayment {
  order: Order
  clientSecret: string
  listingIds: string[]
}

const PENDING_KEY = 'samwab.checkout.pending.v1'

function readPending(): PendingPayment | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_KEY)
    const pending = raw ? (JSON.parse(raw) as PendingPayment) : null
    return pending?.order.payBy && secondsUntil(pending.order.payBy) > 0 ? pending : null
  } catch {
    return null
  }
}

function writePending(pending: PendingPayment | null) {
  try {
    if (pending) window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending))
    else window.sessionStorage.removeItem(PENDING_KEY)
  } catch {
    // Storage blocked: the order page still lets her finish or cancel.
  }
}

/** Pieces in the bag that can't be sold now (sold, withdrawn, or held for someone else). */
async function findUnavailable(items: readonly Product[]): Promise<Product[]> {
  const checks = await Promise.all(
    items.map((item) =>
      getListing(item.id).then(
        (listing) => (listing.status === 'live' ? null : item),
        () => item,
      ),
    ),
  )
  return checks.filter((item): item is Product => item !== null)
}

/**
 * Checkout against the API (reference, section 8): a verified email, a delivery address, the
 * terms when published, then one order for the whole bag. Placing it holds every piece for 10
 * minutes (E68) and opens Stripe's card form; the order page then waits for the payment to land.
 */
export function ApiCheckoutPage() {
  const { user, refresh } = useSession()
  const bag = useBag()
  // F35: a piece bought at an accepted offer is shown (and charged, E44) at the agreed price.
  const agreed = atAgreedPrices(bag.items, useAcceptedOffers())
  const { reload } = useOrders()
  const navigate = useNavigate()
  const legal = useLegalDocuments()

  // Read once, before anything below can clear the saved order.
  const [saved] = useState(() =>
    splitStoredPending(
      readPending(),
      bag.items.map((item) => item.id),
    ),
  )
  const [pending, setPending] = useState<PendingPayment | null>(saved.current)
  const [addingAddress, setAddingAddress] = useState(false)
  const [termsTicked, setTermsTicked] = useState(false)
  const [referral, setReferral] = useState<AcquisitionSource | ''>('')
  // What checkout accepts now (backend E37); her own courier until the answer arrives.
  const [wanted, setWanted] = useState<DeliveryCode>('buyer_courier')
  const offered = useQuery(deliveryChoicesKey, getDeliveryChoices)
  // E75: a seller's bag is sent by her and is bought on its own, never with vault pieces.
  const fromSeller = (pending?.order.items ?? bag.items).filter((item) => item.keeper === 'partner')
  const mixedBag = fromSeller.length > 0 && bag.items.length > 1 && !pending
  const choices = toChoices(offered.data, fromSeller.length > 0)
  // A placed order keeps the choice it was placed with.
  const placedWith: DeliveryCode | null = pending
    ? pending.order.deliveryChoice === 'seller_ships'
      ? 'seller_ships'
      : pending.order.collection
        ? 'collect_in_person'
        : 'buyer_courier'
    : null
  const choice = pickChoice(choices, placedWith ?? wanted)
  const [placing, setPlacing] = useState(false)
  const [problem, setProblem] = useState<string>()
  /** E60: a never-used address: her password or authenticator code first. */
  const [proof, setProof] = useState<ProofWay[] | null>(null)
  const [unavailable, setUnavailable] = useState<Product[]>([])
  const [expired, setExpired] = useState(false)
  /** Set once the card is accepted, so emptying the bag can't redirect away from the order. */
  const [paidOrderId, setPaidOrderId] = useState<string>()
  /** One key per press of the button; reused only when we can't tell if the request arrived. */
  const idempotencyKey = useRef<string | null>(null)

  const pendingTerms = pendingDocuments(legal.data, CHECKOUT_KINDS)
  const onExpired = useCallback(() => setExpired(true), [])

  useEffect(() => writePending(pending), [pending])

  // Cancel an earlier unpaid order for a different bag as soon as checkout opens; placing the new
  // order waits for it, so her own hold can't make her new order fail.
  const staleCancelled = useRef<Promise<unknown>>(Promise.resolve())
  useEffect(() => {
    if (saved.stale)
      staleCancelled.current = cancelOrder(saved.stale.order.id).catch(() => undefined)
  }, [saved.stale])

  if (paidOrderId) return <Navigate to={paths.order(paidOrderId)} replace />
  if (!user) return <Navigate to={routes.signIn} replace state={{ from: routes.checkout }} />
  if (bag.count === 0 && !pending) return <Navigate to={routes.bag} replace />

  const address = user.address.id ? user.address : null
  const needsVerifiedEmail = !user.emailVerified
  const needsAddress = choice.needsAddress
  const sellerSends = choice.code === 'seller_ships'
  const canPlace =
    !mixedBag &&
    !needsVerifiedEmail &&
    (!needsAddress || address !== null) &&
    (pendingTerms.length === 0 || termsTicked)

  async function place() {
    if (!user) return
    const addressId = needsAddress ? address?.id : undefined
    if (needsAddress && !addressId) return
    setPlacing(true)
    setProblem(undefined)
    setProof(null)
    setUnavailable([])
    setExpired(false)
    idempotencyKey.current ??= crypto.randomUUID()
    try {
      if (pendingTerms.length > 0) await acceptAll(pendingTerms)
      await staleCancelled.current

      const listingIds = bag.items.map((item) => item.id)
      const placed: PlacedOrderDto = await sendOrder(listingIds, addressId, idempotencyKey.current)
      idempotencyKey.current = null
      setPending({
        order: toOrder(placed.order, user),
        clientSecret: placed.payment.client_secret,
        listingIds,
      })
    } catch (error) {
      // Only a request that may not have arrived is sent again with the same key.
      if (!isApiError(error, 'network_error')) idempotencyKey.current = null
      await explain(error)
    } finally {
      setPlacing(false)
    }
  }

  async function sendOrder(listingIds: string[], addressId: string | undefined, key: string) {
    const body = {
      listing_ids: listingIds,
      payment_option: 'pay_in_full' as const,
      delivery_choice: choice.code,
      ...(addressId ? { shipping_address_id: addressId } : {}),
      ...(referral ? { acquisition_source: referral } : {}),
    }
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await placeOrder(body, key)
      } catch (error) {
        // The first press is still being worked on: wait a moment and ask again, same key.
        if (isApiError(error, 'idempotency_key_in_progress') && attempt < 5) {
          await new Promise((resolve) => setTimeout(resolve, 1_000))
          continue
        }
        throw error
      }
    }
  }

  async function explain(error: unknown) {
    if (!(error instanceof ApiError)) {
      setProblem('Something went wrong. Please try again.')
      return
    }
    switch (error.code) {
      case 'reauthentication_required':
        setProof(proofWays(error))
        return
      case 'not_authenticated':
        navigate(routes.signIn, { state: { from: routes.checkout } })
        return
      case 'email_not_verified':
        // She chose "Verify later": the code step shows once the session knows it.
        await refresh()
        break
      case 'terms_not_accepted':
      case 'legal_document_not_current':
        legal.retry()
        break
      case 'listing_unavailable':
        setUnavailable(await findUnavailable(bag.items))
        break
    }
    setProblem(error.message)
  }

  function paid() {
    if (!pending) return
    setPaidOrderId(pending.order.id)
    pending.listingIds.forEach((id) => bag.remove(id))
    setPending(null)
    writePending(null)
    reload()
  }

  async function startOver() {
    if (pending) await cancelOrder(pending.order.id).catch(() => undefined)
    setPending(null)
    setExpired(false)
  }

  const order = pending?.order
  const items = order?.items ?? agreed.items
  const totals: OrderTotals = order?.totals ?? {
    pieces: agreed.subtotal,
    tax: null,
    taxLabel: needsAddress
      ? 'Sales tax · worked out from your address'
      : 'Sales tax · worked out at the vault',
    delivery: 0,
    dueNow: agreed.subtotal,
  }

  return (
    <div className="grid min-h-[calc(100vh-56px)] lg:grid-cols-2">
      <div className="px-6 py-10 md:px-10 lg:pr-16 lg:pl-[max(2.5rem,calc((100vw-1440px)/2+108px))]">
        <h1 className="font-serif text-4xl font-normal tracking-tight">Checkout</h1>

        <div className="mt-6">
          <CheckoutStep number={1} title="Contact">
            <p className="text-[11px] text-muted">
              {user.name} · {user.email}
            </p>
            {needsVerifiedEmail && (
              <div className="mt-4">
                <VerifyEmailStep />
              </div>
            )}
          </CheckoutStep>

          <CheckoutStep number={2} title="How would you like to receive it?" serif>
            {mixedBag && (
              <div
                role="status"
                className="mb-4 rounded-[3px] border border-gold-deep/40 bg-sand p-4"
              >
                <p className="text-sm text-ink">
                  {fromSeller[0]!.name} comes straight from its seller, so it’s paid for on its own.
                </p>
                <p className="mt-1 text-[11px] text-ink/80">
                  Keep only it in your bag to pay for it, then buy the rest separately.
                </p>
                <Link to={routes.bag} className="mt-2 inline-block text-[11px] text-ink underline">
                  Back to your bag
                </Link>
              </div>
            )}
            <div className="space-y-2">
              {choices.map((option) => (
                <RadioCard
                  key={option.code}
                  name="delivery"
                  value={option.code}
                  checked={option.code === choice.code}
                  onChange={() => {
                    if (!pending) setWanted(option.code)
                  }}
                  title={option.name}
                  description={option.detail}
                  aside="Free"
                />
              ))}
            </div>
            {!needsAddress ? (
              <p className="mt-4 text-[11px] text-ink">
                {choice.code === 'collect_in_person'
                  ? 'Once you’ve paid, book a time to collect it. We give you the vault’s address with your order. Bring photo ID.'
                  : 'We keep it in the vault until you ask for it.'}
              </p>
            ) : address && !addingAddress ? (
              <p className="mt-4 flex items-baseline justify-between gap-4 text-[11px] text-ink">
                <span>
                  {sellerSends ? 'The seller sends it to' : 'Your courier delivers to'}:{' '}
                  {formatAddress(address)}
                </span>
                {!pending && <TextButton onClick={() => setAddingAddress(true)}>Change</TextButton>}
              </p>
            ) : (
              <div className="mt-4">
                <p className="mb-3 text-[11px] text-ink">
                  {sellerSends
                    ? 'Where should the seller send it? It goes to your default address, and sales tax is worked out from it.'
                    : 'Where should your courier take it? We deliver to your default address, and sales tax is worked out from it.'}
                </p>
                {address ? (
                  <>
                    <AddressBook />
                    <TextButton className="mt-4" onClick={() => setAddingAddress(false)}>
                      Done
                    </TextButton>
                  </>
                ) : (
                  <AddressForm
                    submitLabel="Use this address"
                    onSaved={() => setAddingAddress(false)}
                  />
                )}
              </div>
            )}
          </CheckoutStep>

          <CheckoutStep number={3} title="Payment">
            {pending && order ? (
              <>
                <p className="mb-4 text-[11px] text-ink">
                  Order {order.number}. Your {items.length === 1 ? 'piece is' : 'pieces are'} held
                  for you for{' '}
                  {order.payBy && <HoldCountdown until={order.payBy} onExpired={onExpired} />}.
                </p>
                {expired ? (
                  <div role="alert" className="text-[11px] text-danger">
                    The hold ran out before the payment went through, so nothing was charged.{' '}
                    <TextButton onClick={() => void startOver()}>Start again</TextButton>
                  </div>
                ) : (
                  <CardPayment
                    clientSecret={pending.clientSecret}
                    payLabel={`Pay ${formatPrice(order.totals.dueNow)}`}
                    returnUrl={`${window.location.origin}${paths.order(order.id)}`}
                    onConfirmed={paid}
                  />
                )}
              </>
            ) : (
              <p className="text-[11px] text-muted">
                Card, Apple Pay or Google Pay, by Stripe. No instalments: you pay for the pieces in
                full today. Your card form opens once the order is placed and sales tax is worked
                out.
              </p>
            )}
          </CheckoutStep>

          {!pending && (
            <CheckoutStep number={4} title="One question">
              <Field label="How did you hear about us? (optional)">
                <SelectInput
                  options={referralOptions}
                  placeholder="Choose one"
                  value={referral}
                  onChange={(event) => setReferral(event.target.value as AcquisitionSource | '')}
                />
              </Field>
            </CheckoutStep>
          )}
        </div>
      </div>

      <aside className="bg-sand px-6 py-10 md:px-10 lg:pr-[max(2.5rem,calc((100vw-1440px)/2+108px))] lg:pl-12">
        <div className="lg:sticky lg:top-10">
          <OrderSummaryPanel
            items={items}
            totals={totals}
            listedAt={agreed.listedAt}
            deliveryLabel={deliveryLine(choice)}
            action={
              pending ? (
                <p className="text-[11px] text-muted">
                  {needsAddress
                    ? 'Sales tax is worked out by Stripe from your delivery address.'
                    : 'Sales tax is worked out by Stripe at the vault’s address.'}{' '}
                  {!expired && (
                    <TextButton onClick={() => void startOver()}>Change the bag</TextButton>
                  )}
                </p>
              ) : (
                <div className="space-y-3">
                  {pendingTerms.length > 0 && (
                    <Checkbox
                      checked={termsTicked}
                      onChange={(event) => setTermsTicked(event.target.checked)}
                    >
                      I agree to the{' '}
                      {pendingTerms.map((document, index) => (
                        <span key={document.kind}>
                          {index > 0 && ' and '}
                          <TextLink
                            to={paths.legalDocument(document.kind)}
                            target="_blank"
                            className="text-[11px]"
                          >
                            {document.title.toLowerCase()}
                          </TextLink>
                        </span>
                      ))}
                      .
                    </Checkbox>
                  )}
                  <Button
                    className="h-11 w-full"
                    disabled={!canPlace || placing}
                    onClick={() => void place()}
                  >
                    {placing ? 'Placing your order…' : 'Continue to payment'}
                  </Button>
                  {!canPlace && (
                    <p className="text-[10px] text-muted">
                      {needsVerifiedEmail
                        ? 'Verify your email to continue.'
                        : needsAddress && !address
                          ? 'Add a delivery address to continue.'
                          : 'Tick the box to agree to the terms.'}
                    </p>
                  )}
                </div>
              )
            }
          />
          {proof && (
            <ConfirmItsYou
              ways={proof}
              onConfirmed={() => {
                setProof(null)
                void place()
              }}
              onCancel={() => setProof(null)}
            />
          )}
          {problem && (
            <div role="alert" className="mt-4 text-[11px] text-danger">
              <p>{problem}</p>
              {unavailable.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {unavailable.map((item) => (
                    <li key={item.id} className="flex items-baseline justify-between gap-3">
                      <span className="text-ink">{item.name}</span>
                      <TextButton
                        onClick={() => {
                          bag.remove(item.id)
                          setUnavailable((current) => current.filter((piece) => piece !== item))
                        }}
                      >
                        Remove from bag
                      </TextButton>
                    </li>
                  ))}
                </ul>
              )}
              {unavailable.length === 0 && problem && (
                <Link to={routes.bag} className="mt-2 inline-block underline">
                  Back to your bag
                </Link>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
