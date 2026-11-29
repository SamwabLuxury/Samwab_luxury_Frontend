import { useState } from 'react'
import { Link } from 'react-router'
import { getProduct, gradeLabel } from '@/features/catalog'
import { formatDropLabel, nextDrop, useCountdown } from '@/features/drops'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { padNumber } from '@/shared/lib/text'
import { Button, Eyebrow, Media, TextButton } from '@/shared/ui'

const INCREMENT = 200
const LOT = {
  pieceId: 'birkin-30-noir-togo',
  number: 3,
  currentBid: 18_400,
  bids: 12,
  minutesLeft: 102,
}

/** One live lot: current bid, time left, the next valid bids, and placing a bid. */
export function BidRoomPage() {
  const piece = getProduct(LOT.pieceId)
  const [closesAt] = useState(() => new Date(Date.now() + LOT.minutesLeft * 60_000 + 10_000))
  const { totalHours, minutes, seconds } = useCountdown(closesAt)

  const [current, setCurrent] = useState(LOT.currentBid)
  const [bids, setBids] = useState(LOT.bids)
  const [leading, setLeading] = useState(false)
  const options = [1, 2, 3].map((step) => current + step * INCREMENT)
  const [choice, setChoice] = useState(0)
  const amount = options[choice] ?? options[0] ?? current

  function placeBid() {
    setCurrent(amount)
    setBids((count) => count + 1)
    setLeading(true)
    setChoice(0)
  }

  return (
    <div className="grid gap-8 py-8 lg:grid-cols-[1fr_340px]">
      <div>
        <Eyebrow className="mb-4 flex items-center gap-2">
          <span aria-hidden className="size-1.5 rounded-full bg-gold" />
          {formatDropLabel(nextDrop)} · Live · Lot {padNumber(LOT.number)} of{' '}
          {nextDrop.pieces.length + 4}
        </Eyebrow>
        <Media asset={piece.image} priority className="aspect-[3/2]" />
        <ul className="mt-3 flex gap-2">
          {['', 'object-top', 'object-bottom', 'object-left', 'object-right'].map(
            (focus, index) => (
              <li key={focus || 'main'}>
                <Media
                  asset={piece.image}
                  className={cn(
                    'size-12 border',
                    index === 0 ? 'border-gold' : 'border-transparent opacity-70',
                  )}
                  imageClassName={focus}
                />
              </li>
            ),
          )}
        </ul>
      </div>

      <aside className="self-start bg-white p-6 text-ink">
        <p className="text-[10px] tracking-[0.16em] text-muted uppercase">{piece.designer}</p>
        <h1 className="mt-1 font-serif text-3xl">{piece.name}</h1>
        <p className="mt-1 font-mono text-[10px] text-muted">
          Nº {piece.passportNumber} · graded {gradeLabel(piece.grade)} · checked by{' '}
          {piece.checkedBy}
        </p>

        <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
          <div>
            <p className="text-[10px] text-muted">Current bid</p>
            <p className="font-mono text-2xl">{formatPrice(current)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-muted">Closes in</p>
            <p className="font-mono text-2xl" aria-live="off">
              {padNumber(totalHours)}:{padNumber(minutes)}:{padNumber(seconds)}
            </p>
          </div>
        </div>
        <p role="status" className={cn('mt-2 text-[10px]', leading ? 'text-gold' : 'text-muted')}>
          {bids} bids · {leading ? 'you are leading' : 'you are not leading'}
        </p>

        <div role="radiogroup" aria-label="Your bid" className="mt-4 grid grid-cols-3 gap-2">
          {options.map((option, index) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={choice === index}
              onClick={() => setChoice(index)}
              className={cn(
                'h-9 border font-mono text-[11px]',
                choice === index ? 'border-ink' : 'border-line',
              )}
            >
              {formatPrice(option)}
            </button>
          ))}
        </div>
        <Button className="mt-3 h-11 w-full" onClick={placeBid}>
          Place bid · {formatPrice(amount)}
        </Button>
        <TextButton className="mt-3">Or leave a standing bid up to your maximum</TextButton>
        <p className="mt-4 border-t border-line pt-3 text-[10px] text-muted">
          If you win, 50% to Visa at close, balance within 24 h. Increments are illustrative (rule
          TBD).
        </p>
        <Link
          to={paths.piece(piece.id)}
          className="mt-2 block text-[10px] text-ink underline underline-offset-4"
        >
          See its passport and marks
        </Link>
      </aside>
    </div>
  )
}
