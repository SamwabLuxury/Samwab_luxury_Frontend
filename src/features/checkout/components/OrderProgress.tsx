import { useState } from 'react'
import { Link } from '@/shared/router'
import { isApiError } from '@/shared/api'
import { paths } from '@/shared/config'
import { formatLongDate, formatTime } from '@/shared/lib/date'
import { buttonStyles, Button, Eyebrow } from '@/shared/ui'
import { confirmDelivery } from '../api/ordersApi'
import { COLLECT_IN_PERSON } from '../config'
import { secondsUntil } from '../lib/countdown'
import { returnHeadline, timelineLabel } from '../lib/orderLabels'
import type { Order } from '../types'
import { CollectionBooking } from './CollectionBooking'
import { HoldCountdown } from './HoldCountdown'

interface OrderProgressProps {
  order: Order
  /** Reads the order again after a change. */
  reload: () => void
}

const when = (iso: string) => {
  const date = new Date(iso)
  return `${formatLongDate(date)}, ${formatTime(date)}`
}

/**
 * Where the order is after payment (build E34): "It arrived" while her courier has it, the
 * 12 hours to ask for a return once delivered, her return, and every step so far. A seller's bag
 * (E75): the seller's deadline while it waits, then her courier and tracking number.
 */
export function OrderProgress({ order, reload }: OrderProgressProps) {
  const [confirming, setConfirming] = useState(false)
  const [problem, setProblem] = useState<string>()
  // The window the countdown saw run out; a new delivery (after "It arrived") brings a new one.
  const [expiredAt, setExpiredAt] = useState<string>()

  async function arrived() {
    setConfirming(true)
    setProblem(undefined)
    try {
      await confirmDelivery(order.id)
    } catch (error) {
      // not_on_its_way / already_delivered: say why, then show the order as it is now.
      setProblem(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setConfirming(false)
      reload()
    }
  }

  const fromSeller = order.deliveryChoice === 'seller_ships'
  const timeline = order.timeline ?? []
  const request = order.returnRequest
  const windowEndsAt = order.returnWindowEndsAt
  const windowOpen = Boolean(
    windowEndsAt && expiredAt !== windowEndsAt && secondsUntil(windowEndsAt) > 0,
  )
  const canReturn = order.status === 'delivered' && !request && windowOpen && windowEndsAt

  return (
    <section className="mt-8 rounded-[3px] border border-line bg-white p-5">
      <Eyebrow tone="muted">Where your order is</Eyebrow>

      {fromSeller && order.status === 'paid' && (
        <div className="mt-3">
          <p className="text-sm text-ink">
            {order.shipBy
              ? `The seller sends it to you by ${when(order.shipBy)}.`
              : 'The seller is getting it ready to send.'}
          </p>
          <p className="mt-1 text-[11px] text-muted">
            We email you the courier and tracking number as soon as it goes. If it isn’t sent in
            time, you get a full refund.
          </p>
        </div>
      )}

      {order.status === 'shipped' && (
        <div className="mt-3">
          <p className="text-sm text-ink">
            {fromSeller
              ? `The seller sent it${order.sellerShipment ? ` with ${order.sellerShipment.carrier}` : ''}.`
              : 'Your courier has it.'}
          </p>
          {fromSeller && order.sellerShipment && (
            <p className="mt-1 text-[11px] text-muted">
              Tracking number{' '}
              <span className="font-mono text-[10px] text-ink">
                {order.sellerShipment.trackingNumber}
              </span>
              {order.sellerShipment.trackingUrl && (
                <>
                  {' · '}
                  <a
                    href={order.sellerShipment.trackingUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-ink underline"
                  >
                    Track it with {order.sellerShipment.carrier}
                  </a>
                </>
              )}
            </p>
          )}
          {order.courier && (
            <p className="mt-1 font-mono text-[10px] text-muted">
              {order.courier.carrier} · {order.courier.trackingNumber}
            </p>
          )}
          <Button className="mt-4 h-10 px-6" disabled={confirming} onClick={() => void arrived()}>
            {confirming ? 'Saving…' : 'It arrived'}
          </Button>
        </div>
      )}

      {order.status === 'delivered' && !request && (
        <div className="mt-3">
          {canReturn ? (
            <>
              <p className="text-sm text-ink">
                You have{' '}
                <HoldCountdown until={windowEndsAt} onExpired={() => setExpiredAt(windowEndsAt)} />{' '}
                to ask for a return.
              </p>
              <p className="mt-1 text-[11px] text-muted">
                After that the sale is final. Who pays return shipping is still to be confirmed.
              </p>
              <Link
                to={paths.orderReturn(order.id)}
                className={buttonStyles({ variant: 'outline', className: 'mt-4 h-10 px-6' })}
              >
                Ask for a return
              </Link>
            </>
          ) : (
            <p className="text-sm text-ink">Delivered. The time to ask for a return has passed.</p>
          )}
        </div>
      )}

      {request && (
        <div className="mt-3">
          <p className="text-sm text-ink">{returnHeadline(request)}</p>
          <p className="mt-1 font-mono text-[10px] text-muted">
            Return {request.reference} · {request.reasonLabel}
          </p>
          {request.status === 'claim_sent' && request.note && (
            <blockquote className="mt-3 border-l-2 border-line pl-3 text-[11px] text-ink/80">
              {request.note}
            </blockquote>
          )}
          {request.status === 'started' && request.sendTo && (
            <div className="mt-3 text-[11px] text-ink">
              <p>Send it to:</p>
              <address className="mt-1 not-italic">
                {request.sendTo.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <p className="mt-2 text-muted">
                Write <span className="font-mono text-ink">{request.reference}</span> on the parcel.
                Who pays return shipping is still to be confirmed.
              </p>
            </div>
          )}
          {request.status === 'declined' && request.message && (
            <p className="mt-3 text-[11px] text-ink">{request.message}</p>
          )}
        </div>
      )}

      {order.status === 'completed' && !request && (
        <p className="mt-3 text-sm text-ink">The sale is final. It’s yours.</p>
      )}

      {COLLECT_IN_PERSON && order.collection && order.collection.status !== 'collected' && (
        <CollectionBooking order={order} collection={order.collection} reload={reload} />
      )}

      {problem && (
        <p role="alert" className="mt-3 text-[11px] text-danger">
          {problem}
        </p>
      )}

      {timeline.length > 0 && (
        <ol className="mt-5 space-y-1.5 border-t border-line pt-4 text-[11px]">
          {timeline.map((step) => (
            <li key={`${step.status}-${step.at}`} className="grid grid-cols-[1fr_auto] gap-3">
              <span className="text-ink">{timelineLabel(step.status)}</span>
              <span className="font-mono text-[10px] text-muted">{when(step.at)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
