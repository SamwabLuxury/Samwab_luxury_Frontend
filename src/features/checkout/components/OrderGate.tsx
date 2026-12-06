import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { isApiError } from '@/shared/api'
import { routes } from '@/shared/config'
import { buttonStyles, Eyebrow, Section, TextButton } from '@/shared/ui'
import { cancelOrder } from '../api/ordersApi'
import { useOrder } from '../model/useOrder'
import type { Order } from '../types'
import { HoldCountdown } from './HoldCountdown'

interface OrderGateProps {
  orderId: string
  /** What to show once the order is paid; `reload` reads it again after a change. */
  children: (order: Order, reload: () => void) => ReactNode
}

const cancelReasons: Record<string, string> = {
  hold_expired:
    'The 15-minute hold ran out before the payment went through, so nothing was charged.',
  buyer_cancelled: 'You cancelled it before paying, so nothing was charged.',
}

/**
 * Shows an order once it is paid. Until then: "Confirming your payment" (read again every few
 * seconds while Stripe tells the API), or why it was cancelled.
 */
export function OrderGate({ orderId, children }: OrderGateProps) {
  const result = useOrder(orderId)
  const [cancelling, setCancelling] = useState(false)
  const [problem, setProblem] = useState<string>()

  if (result.status === 'missing') throw new Response('Order not found', { status: 404 })
  const { order } = result
  if (!order) {
    return (
      <Notice
        eyebrow="Your order"
        title={result.status === 'error' ? 'We couldn’t load this order.' : 'Loading your order…'}
      >
        {result.status === 'error' && (
          <button type="button" onClick={result.retry} className={buttonStyles({ size: 'sm' })}>
            Try again
          </button>
        )}
      </Notice>
    )
  }

  // Paid and everything after it. A refund after delivery (build E33) is shown on the order
  // itself; a refund with no refunds listed is a payment that arrived after a cancellation.
  const settledRefund = order.status === 'refunded' && (order.refunds ?? []).length > 0
  if (
    settledRefund ||
    (order.status !== 'pending_payment' &&
      order.status !== 'cancelled' &&
      order.status !== 'refunded')
  ) {
    return <>{children(order, result.retry)}</>
  }

  async function cancel() {
    setCancelling(true)
    setProblem(undefined)
    try {
      await cancelOrder(orderId)
    } catch (error) {
      // order_already_paid: the payment went through after all; the page shows the confirmation.
      if (!isApiError(error, 'order_already_paid')) {
        setProblem(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
      }
    } finally {
      setCancelling(false)
      result.retry()
    }
  }

  if (order.status === 'pending_payment') {
    return (
      <Notice eyebrow={`Order ${order.number}`} title="Confirming your payment…">
        <p className="text-xs text-muted">
          This page moves on by itself as soon as the payment is confirmed. Your pieces are held for
          you{order.payBy ? ' for another ' : ''}
          {order.payBy && <HoldCountdown until={order.payBy} />}.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Link to={routes.checkout} className={buttonStyles({ variant: 'outline', size: 'sm' })}>
            Back to payment
          </Link>
          <TextButton onClick={() => void cancel()} disabled={cancelling}>
            {cancelling ? 'Cancelling…' : 'Cancel this order'}
          </TextButton>
        </div>
        {problem && (
          <p role="alert" className="mt-3 text-[11px] text-danger">
            {problem}
          </p>
        )}
      </Notice>
    )
  }

  const reason =
    order.status === 'refunded'
      ? 'Your payment arrived after the order was cancelled, so it has been sent back to you.'
      : (cancelReasons[order.cancelReason ?? ''] ??
        'This order was cancelled. Nothing was charged.')
  return (
    <Notice
      eyebrow={`Order ${order.number}`}
      title={order.status === 'refunded' ? 'This order was refunded.' : 'This order was cancelled.'}
    >
      <p className="text-xs text-muted">{reason}</p>
      <Link to={routes.bag} className={buttonStyles({ size: 'sm', className: 'mt-6' })}>
        Back to your bag
      </Link>
    </Notice>
  )
}

function Notice({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children?: ReactNode
}) {
  return (
    <Section>
      <div className="mx-auto max-w-md text-center">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 role="status" className="mt-3 font-serif text-3xl font-normal">
          {title}
        </h1>
        <div className="mt-3">{children}</div>
      </div>
    </Section>
  )
}
