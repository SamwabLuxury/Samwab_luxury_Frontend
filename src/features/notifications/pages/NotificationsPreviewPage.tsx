import { useMemo } from 'react'
import { useOrders } from '@/features/checkout'
import { Container, Eyebrow } from '@/shared/ui'
import { WhatsAppMessage } from '../components/WhatsAppMessage'
import { messagesFor } from '../data/messages'
import { renderEmailHtml } from '../lib/renderEmail'

const SAMPLE_ORDER = '2611-0042'

/**
 * Development-only gallery of every customer message, filled from the seed order.
 * Emails render in iframes exactly as they would be sent; WhatsApp shows the chat bubble.
 */
export function NotificationsPreviewPage() {
  const order = useOrders().findOrder(SAMPLE_ORDER)
  const messages = useMemo(() => (order ? messagesFor(order) : []), [order])
  const baseUrl = window.location.origin

  return (
    <main className="min-h-dvh bg-cream py-12">
      <Container>
        <Eyebrow>Development · not part of the site</Eyebrow>
        <h1 className="mt-2 font-serif text-4xl font-normal">Emails and WhatsApp</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          The six order and return messages, filled from order {SAMPLE_ORDER}. The backend sends the
          same content through <code className="font-mono text-xs">renderEmailHtml</code> and the
          WhatsApp Business API.
        </p>

        <ol className="mt-10 space-y-14">
          {messages.map(({ email, whatsapp }, index) => (
            <li key={email.id} className="border-t border-line pt-6">
              <p className="font-mono text-micro tracking-[0.16em] text-muted uppercase">
                {String(index + 1).padStart(2, '0')} · {email.id}
              </p>
              <p className="mt-1 text-sm">
                <span className="text-muted">Subject:</span> {email.subject}
              </p>
              <div className="mt-5 grid items-start gap-8 lg:grid-cols-[minmax(0,640px)_300px]">
                <iframe
                  title={`${email.subject} (email)`}
                  sandbox=""
                  srcDoc={renderEmailHtml(email, { baseUrl })}
                  className="h-230 w-full border border-line bg-white"
                />
                <WhatsAppMessage message={whatsapp} />
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </main>
  )
}
