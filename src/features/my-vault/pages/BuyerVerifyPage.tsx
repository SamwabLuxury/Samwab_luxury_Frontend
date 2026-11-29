import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { gradeLabel } from '@/features/catalog'
import { routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import {
  Button,
  buttonStyles,
  DescriptionList,
  Field,
  Media,
  SegmentedProgress,
  TextButton,
  TextInput,
  TextLink,
} from '@/shared/ui'
import { FlowFrame } from '../components/FlowFrame'
import { findHolding, verifyQuestions } from '../data/holdings.mock'

type Stage =
  | { kind: 'question'; index: number }
  | { kind: 'different' }
  | { kind: 'confirmed' }
  | { kind: 'returning' }

const DEADLINE = 'tomorrow 10:42'
const TIME_LEFT = '23 h left to answer'

/**
 * Buyer to verify: pieces not checked at Vault 1 are checked by their buyer on delivery.
 * Three yes/no questions; any "no" opens a return to the seller.
 */
export function BuyerVerifyPage() {
  const { pieceId = '' } = useParams()
  const holding = findHolding(pieceId)
  const [stage, setStage] = useState<Stage>({ kind: 'question', index: 0 })
  const [difference, setDifference] = useState('')
  if (!holding) throw new Response('Not in your vault', { status: 404 })

  const { product } = holding
  const price = formatPrice(product.price)
  const detail = `Nº ${product.passportNumber} · Buyer to verify · delivered today, 10:42`
  const vaultLink = { label: 'Back to My Vault', to: routes.myVault }
  const afterwards = (
    <div className="mt-6 flex flex-wrap items-center gap-5">
      <Link to={routes.myVault} className={buttonStyles({ className: 'h-11 px-6' })}>
        Back to My Vault
      </Link>
      <TextLink to={routes.concierge}>Questions? Message the concierge</TextLink>
    </div>
  )

  if (stage.kind === 'confirmed') {
    return (
      <FlowFrame
        step="Buyer to verify · confirmed today"
        title="It’s yours."
        intro={`You confirmed it’s what you were shown. We’ve paid the seller ${price} and the sale is final.`}
      >
        <DescriptionList
          dividers={false}
          className="rounded-[2px] bg-sand/80 px-5 py-3"
          items={[
            { label: 'Piece', value: `${product.name} · Nº ${product.passportNumber}` },
            { label: 'Grade', value: gradeLabel(product.grade) },
            { label: 'Checked by', value: 'You' },
            { label: 'Paid to seller', value: `${price} USD` },
          ]}
        />
        {afterwards}
      </FlowFrame>
    )
  }

  if (stage.kind === 'returning') {
    return (
      <FlowFrame
        step="Buyer to verify · return to seller"
        title="We’ve told the seller."
        intro={`We’ve emailed you their return address. Once they have it back, you’re refunded ${price} the way you paid.`}
      >
        <SegmentedProgress
          steps={[
            { id: 'reported', label: 'Reported', caption: 'Today', state: 'done' },
            { id: 'sent', label: 'Sent back', caption: 'You post it', state: 'current' },
            { id: 'received', label: 'Seller has it', caption: 'Next', state: 'upcoming' },
            { id: 'refunded', label: 'Refunded', caption: price, state: 'upcoming' },
          ]}
        />
        {afterwards}
      </FlowFrame>
    )
  }

  if (stage.kind === 'different') {
    return (
      <FlowFrame
        product={product}
        detail={detail}
        back={{ label: 'Back', onClick: () => setStage({ kind: 'question', index: 0 }) }}
        step={`Not what was shown · ${TIME_LEFT}`}
        title="Tell us what’s different."
      >
        <Field label="In a sentence or two" hint="Add photos on the questions before, if you can.">
          <TextInput
            value={difference}
            onChange={(event) => setDifference(event.target.value)}
            placeholder="The clasp is a different shape from the photograph."
          />
        </Field>
        <DescriptionList
          dividers={false}
          className="mt-5 rounded-[2px] bg-sand/80 px-5 py-3"
          items={[
            { label: 'The seller is paid', value: 'Nothing, for now' },
            { label: 'It goes back to', value: 'The seller' },
            { label: 'Return shipping', value: 'Yours' },
            { label: 'You’re refunded', value: `${price}, once the seller has it back` },
          ]}
        />
        <p className="mt-4 text-[11px] text-muted">
          A Buyer to verify piece wasn’t checked at Vault 1, so it goes straight back to its seller.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <Button
            className="h-11 px-6"
            disabled={!difference.trim()}
            onClick={() => setStage({ kind: 'returning' })}
          >
            Send it back
          </Button>
          <TextButton onClick={() => setStage({ kind: 'confirmed' })}>
            It’s fine, keep it
          </TextButton>
        </div>
      </FlowFrame>
    )
  }

  const question = verifyQuestions[stage.index]
  if (!question) return null
  const isLast = stage.index === verifyQuestions.length - 1

  return (
    <FlowFrame
      product={product}
      detail={detail}
      back={
        stage.index === 0
          ? vaultLink
          : { label: 'Back', onClick: () => setStage({ kind: 'question', index: stage.index - 1 }) }
      }
      step={`Question ${stage.index + 1} of ${verifyQuestions.length} · ${TIME_LEFT}`}
      title={question.question}
    >
      <ul className={question.shots.length > 1 ? 'grid grid-cols-2 gap-3' : 'grid'}>
        {question.shots.map((shot) => (
          <li key={shot.caption}>
            <Media asset={shot.image} className="aspect-[4/3]" imageClassName={shot.focus} />
            <p className="mt-1.5 text-[10px] text-muted">{shot.caption}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-3">
        <Button
          className="h-10 px-5"
          onClick={() =>
            setStage(isLast ? { kind: 'confirmed' } : { kind: 'question', index: stage.index + 1 })
          }
        >
          {question.yesLabel}
        </Button>
        <Button
          variant="outline"
          className="h-10 px-5"
          onClick={() => setStage({ kind: 'different' })}
        >
          No, it doesn’t
        </Button>
      </div>
      <p className="mt-4 text-[11px] text-muted">
        If you don’t answer by {DEADLINE}, we take it as a yes and pay the seller {price}.
      </p>
    </FlowFrame>
  )
}
