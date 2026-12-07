import { withName } from '@/shared/lib/text'
import { useId, useState } from 'react'
import { Link } from '@/shared/router'
import { useSession } from '@/features/account'
import { routes } from '@/shared/config'
import { Button, buttonStyles, DescriptionList, RadioCard, TextButton, TextLink } from '@/shared/ui'
import { OnboardingFrame, RoleIntro, RoleStamp } from '../components/RoleFrames'

type Stage = 'intro' | 'card' | 'done'

/** Becoming a bidder: one step (confirm a card), since two-step sign-in is already on. */
export function BecomeBidderPage() {
  const { user, enableRole, setMode } = useSession()
  const [stage, setStage] = useState<Stage>('intro')
  const [card, setCard] = useState('visa')
  const [stampedOn] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  )
  const cardName = useId()
  const twoStepOn = Boolean(user?.roles.selling.enabled)

  if (stage === 'intro') {
    return (
      <RoleIntro
        eyebrow="Bidding · same account"
        title="Bid in drops"
        intro="Any member can bid. Place a bid while a drop is open, or leave a standing bid on a piece you want. Here’s exactly how the money works."
        points={[
          {
            title: 'The highest bid wins when the drop closes',
            body: 'You see the current bid and the next valid bid; nothing is charged while you bid.',
          },
          {
            title: '50% is charged at close',
            body: 'From the card you confirm now. You get an email and a WhatsApp message.',
          },
          {
            title: 'The balance is due within 24 hours',
            body: 'Pay it and the piece is yours. Miss it and the 50% is refunded; the next bidder is offered it.',
          },
          {
            title: 'Twice missed, bidding pauses',
            body: 'A 30-day pause on bidding (proposed rule). Buying is never affected.',
          },
        ]}
        cardTitle="To bid, you need"
        requirements={[
          { title: 'Confirm a card for bids', body: 'Visa is on file · about 1 min' },
          {
            title: 'Two-step sign-in',
            body: twoStepOn ? 'Already on from selling · skipped' : 'About 1 min',
            done: twoStepOn,
          },
        ]}
        startLabel="Start · about 1 minute"
        onStart={() => setStage('card')}
        footnote="Bid limits and increments are set by Samwab (rules TBD)."
      />
    )
  }

  if (stage === 'done') {
    return (
      <RoleStamp
        role="Bidder"
        stampedOn={stampedOn}
        title={withName('You can bid', user?.firstName)}
        intro="Your account can now buy, sell and bid. Switch from your name, any time."
        seals={['Buyer', 'Seller', 'Bidder']}
        actions={
          <>
            <Link
              to={`${routes.home}?phase=early-access`}
              className={buttonStyles({ className: 'h-10 px-5' })}
            >
              See Drop 04
            </Link>
            <Link
              to={routes.bidRoom}
              className={buttonStyles({ variant: 'outline', className: 'h-10 px-5' })}
            >
              Go to your bids
            </Link>
            <TextLink to={routes.sell}>Back to selling</TextLink>
          </>
        }
      />
    )
  }

  return (
    <OnboardingFrame
      railTitle="Becoming a bidder"
      rail={[
        { id: 'card', label: 'Confirm a card', caption: 'Now', state: 'current' },
        {
          id: 'two-step',
          label: 'Two-step sign-in',
          caption: twoStepOn ? 'Already on · skipped' : 'Next',
          state: twoStepOn ? 'done' : 'upcoming',
        },
        { id: 'stamp', label: 'Bidder stamp', caption: 'Your bids open', state: 'upcoming' },
      ]}
      step="Step 1 of 1"
      title="Confirm a card for bids"
      intro="If you win, 50% is charged to this card when the drop closes. No charge now; your bank may ask you to approve."
    >
      <div className="divide-y divide-line">
        <RadioCard
          variant="row"
          name={cardName}
          value="visa"
          checked={card === 'visa'}
          onChange={() => setCard('visa')}
          title="Visa · expires 08/29"
        />
        <RadioCard
          variant="row"
          name={cardName}
          value="new"
          checked={card === 'new'}
          onChange={() => setCard('new')}
          title="Add a different card"
        />
      </div>
      <DescriptionList
        className="mt-4 border border-line bg-white px-4"
        items={[
          { label: 'Charged at close', value: '50% of your winning bid' },
          { label: 'Balance', value: 'Within 24 hours, any card or bank' },
          { label: 'Your bid limit', value: 'Set by Samwab · TBD' },
          { label: 'Card checks', value: 'By Stripe; Samwab never stores the number' },
        ]}
      />
      <div className="mt-6 flex items-center gap-5">
        <Button
          className="h-10 px-5"
          onClick={() => {
            enableRole('bidding', 'Visa confirmed · no bids yet')
            setMode('Bidding')
            setStage('done')
          }}
        >
          Confirm card
        </Button>
        <TextButton onClick={() => setStage('intro')}>Back</TextButton>
      </div>
    </OnboardingFrame>
  )
}
