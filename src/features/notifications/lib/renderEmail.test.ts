import { describe, expect, it } from 'vitest'
import { demoUser } from '@/features/account'
import { getProduct } from '@/features/catalog'
import type { Order } from '@/features/checkout'
import { messagesFor } from '../data/messages'
import { absoluteUrl, renderEmailHtml } from './renderEmail'

const items = [getProduct('kelly-28-gold-togo'), getProduct('datejust-36-jubilee')]
const pieces = items.reduce((sum, item) => sum + item.price, 0)

const order: Order = {
  id: '2611-0042',
  number: '2611-0042',
  status: 'paid',
  placedAt: '2026-11-18T10:21:00',
  paidWith: 'Visa',
  customer: {
    name: demoUser.name,
    firstName: demoUser.firstName,
    email: demoUser.email,
    address: demoUser.address,
  },
  items,
  delivery: { method: 'courier', address: demoUser.address },
  totals: {
    pieces,
    tax: 1_000,
    taxLabel: 'Sales tax · New York',
    delivery: 0,
    dueNow: pieces + 1_000,
  },
}

const BASE = 'https://samwabluxury.com'

describe('absoluteUrl', () => {
  it('resolves paths and query-only links against the base', () => {
    expect(absoluteUrl('/track?order=1', BASE)).toBe('https://samwabluxury.com/track?order=1')
    expect(absoluteUrl('?concierge=open', BASE)).toBe('https://samwabluxury.com/?concierge=open')
  })
})

describe('renderEmailHtml', () => {
  const messages = messagesFor(order)

  it('builds all six messages in the order a customer receives them', () => {
    expect(messages.map((message) => message.email.id)).toEqual([
      'order-confirmed',
      'ready-to-collect',
      'buyer-to-verify',
      'return-started',
      'claim-received',
      'refund-sent',
    ])
  })

  it.each(messages.map((message) => [message.email.id, message.email] as const))(
    '%s renders a complete, email-safe document',
    (_id, email) => {
      const html = renderEmailHtml(email, { baseUrl: BASE })

      expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
      expect(html).toContain(email.title)
      expect(html).toContain(email.preheader.slice(0, 20))
      expect(html).toContain('Passports only open on samwabluxury.com')
      // Inboxes have no base URL: every link and image must be absolute.
      expect(html).not.toMatch(/(href|src)="\/(?!\/)/)
      expect(html).not.toMatch(/<script|class=/)
    },
  )
})
