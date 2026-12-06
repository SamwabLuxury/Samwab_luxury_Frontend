import { useState } from 'react'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Button, DescriptionList, Drawer, Eyebrow } from '@/shared/ui'
import type { Holding } from '../types'
import { HoldingHeader } from './HoldingHeader'

interface OfferDrawerProps {
  holding: Holding
  onClose: () => void
}

/** "An offer": the amount, what the seller receives, and accept or decline. */
export function OfferDrawer({ holding, onClose }: OfferDrawerProps) {
  const [decision, setDecision] = useState<'accepted' | 'declined'>()
  const { product, offer } = holding
  if (!offer) return null

  return (
    <Drawer
      title={decision ? (decision === 'accepted' ? 'Accepted.' : 'Declined.') : 'An offer'}
      onClose={onClose}
    >
      <HoldingHeader
        product={product}
        detail={`Nº ${product.passportNumber} · listed at ${formatPrice(offer.listedAt)} · ${holding.statusNote.split(' · ').at(-1)}`}
      />

      {decision ? (
        <div className="mt-6 border-t border-line pt-6">
          <p className="text-xs text-ink">
            {decision === 'accepted'
              ? 'The dealer is charged now. We pack it on camera for their courier, and you are paid within 7 days after the buyer’s 12-hour return window closes.'
              : `It stays listed at ${formatPrice(offer.listedAt)}. We tell you about any new offer.`}
          </p>
          <Button className="mt-6 h-11 w-full" onClick={onClose}>
            Back to My Vault
          </Button>
        </div>
      ) : (
        <div className="mt-6 border-t border-line pt-6">
          <p className="text-[11px] text-muted">{offer.from} offers</p>
          <p className="mt-1 font-serif text-5xl leading-none text-ink">
            {formatPrice(offer.amount)}
          </p>
          <p className="mt-2 text-[10px] text-muted">
            Open until {offer.openUntil}. Above your minimum.
          </p>

          <DescriptionList
            monoValues
            className="mt-5 border-y border-line"
            items={[
              { label: 'Offer', value: formatPrice(offer.amount) },
              { label: 'Our fee', value: 'To be confirmed' },
              {
                label: (
                  <>
                    You would receive
                    <span className="block text-[9px]">Shown in full before you confirm</span>
                  </>
                ),
                value: 'Shown once the fee is set',
              },
            ]}
          />

          <div className="mt-5 rounded-[2px] bg-sand/80 p-4">
            <Eyebrow tone="ink">When you’d be paid</Eyebrow>
            <p className="mt-2 text-[11px] text-ink/80">
              The dealer is charged when you accept. We pack it on camera for the dealer’s courier;
              you’re paid within 7 days after the buyer’s 12-hour return window closes.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button className="h-11" onClick={() => setDecision('accepted')}>
              Accept {formatPrice(offer.amount)}
            </Button>
            <Button variant="outline" className="h-11" onClick={() => setDecision('declined')}>
              Decline
            </Button>
          </div>
          <p className="mt-3 text-[10px] text-muted">
            Declining keeps it listed at {formatPrice(offer.listedAt)}. Offers below half of recent
            sales never reach you.
          </p>
        </div>
      )}
    </Drawer>
  )
}
