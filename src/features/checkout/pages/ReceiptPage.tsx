import { useParams } from 'react-router'
import { formatAddress } from '@/features/account'
import { env } from '@/shared/config'
import { formatLongDate, formatTime } from '@/shared/lib/date'
import { formatPriceExact } from '@/shared/lib/formatPrice'
import { Button, Monogram, Wordmark } from '@/shared/ui'
import { OrderGate } from '../components/OrderGate'
import { salesTaxRate } from '../lib/totals'
import type { Order } from '../types'

const label = 'text-[9px] text-muted'

/** Printable receipt. "Save as PDF" uses the browser's print dialog. */
export function ReceiptPage() {
  const { orderId = '' } = useParams()
  return <OrderGate orderId={orderId}>{(order) => <Receipt order={order} />}</OrderGate>
}

function Receipt({ order }: { order: Order }) {
  const placed = new Date(order.placedAt)
  const { totals, delivery, customer } = order
  // The placeholder rate table only; with the API the tax is Stripe's, shown as an amount.
  const rate =
    env.dataSource === 'mock' && delivery.method === 'courier'
      ? salesTaxRate(delivery.address.region)
      : undefined

  return (
    <main className="min-h-screen bg-cream px-4 py-10 print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-2xl justify-end print:hidden">
        <Button size="sm" onClick={() => window.print()}>
          Save as PDF
        </Button>
      </div>

      <article className="mx-auto max-w-2xl bg-white p-10 shadow-sm print:shadow-none">
        <header className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-3 text-ink">
            <Monogram />
            <span aria-hidden className="h-7 w-px bg-ink/25" />
            <Wordmark className="text-lg" />
          </div>
          <p className="text-right text-[10px] leading-relaxed">
            <span className="block text-ink">Legal name: to be confirmed</span>
            <span className="block text-muted">Registered address: to be confirmed</span>
          </p>
        </header>

        <h1 className="mt-8 font-serif text-4xl font-normal">Receipt</h1>
        <dl className="mt-2 flex gap-10 border-b border-line pb-5">
          {[
            ['Order', order.number],
            ['Date', `${formatLongDate(placed)}, ${formatTime(placed)}`],
            ['Paid with', order.paidWith || '—'],
          ].map(([term, value]) => (
            <div key={term}>
              <dt className={label}>{term}</dt>
              <dd className="font-mono text-[11px] text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-6 text-[11px]">
          <p className={label}>Billed and delivered to</p>
          <p className="mt-1 font-medium text-ink">{customer.name}</p>
          <p className="whitespace-pre-line text-ink">{formatAddress(customer.address, '\n')}</p>
          <p className="text-ink">{customer.address.country}</p>
        </section>

        <table className="mt-8 w-full text-left text-[11px]">
          <thead>
            <tr className="border-b border-line text-[10px] text-muted">
              <th className="py-2 font-normal">Item</th>
              <th className="py-2 font-normal">Passport</th>
              <th className="py-2 font-normal">Grade</th>
              <th className="py-2 text-right font-normal">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {order.items.map((item) => (
              <tr key={item.id} className="align-top">
                <td className="py-3 font-medium text-ink">
                  {item.designer} {item.name}
                </td>
                <td className="py-3 font-mono text-muted">Nº {item.passportNumber}</td>
                <td className="py-3 text-ink">
                  {item.grade}
                  {item.keeper === 'partner' && ', confirmed on arrival'}
                </td>
                <td className="py-3 text-right font-mono text-ink">
                  {formatPriceExact(item.price)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-4 ml-auto w-64 divide-y divide-line border-t border-line text-[11px]">
          {[
            ['Subtotal', formatPriceExact(totals.pieces)],
            [
              `${totals.taxLabel}${rate ? `, ${(rate * 100).toFixed(3)}%` : ''}`,
              totals.tax === null ? 'At collection' : formatPriceExact(totals.tax),
            ],
            [
              delivery.method === 'courier'
                ? 'Delivery · your own courier'
                : 'Collection at the vault',
              formatPriceExact(totals.delivery),
            ],
          ].map(([term, value]) => (
            <div key={term} className="flex justify-between py-2">
              <dt className="text-muted">{term}</dt>
              <dd className="font-mono text-ink">{value}</dd>
            </div>
          ))}
          <div className="flex justify-between py-2 font-medium">
            <dt className="text-ink">Total paid</dt>
            <dd className="font-mono text-ink">{formatPriceExact(totals.dueNow)} USD</dd>
          </div>
        </dl>

        <footer className="mt-10 border-t border-line pt-5 text-[11px] leading-relaxed">
          <p className="font-medium text-ink">If it isn’t as described</p>
          <p className="mt-1 text-muted">
            Tell us within 12 hours of delivery if a piece differs from its passport or its
            photographs. A person reads every claim; if we agree, we take it back and refund you
            once it’s checked at the vault. You can also change your mind within those 12 hours.
          </p>
          <p className="mt-4 text-muted">
            Passports open only on samwab.com. Samwab Luxury is not affiliated with any house whose
            pieces we sell.
          </p>
        </footer>
      </article>
    </main>
  )
}
