/** The interactive illustration for each "Coming soon" slide. Everything in them is an example. */
import { useState, type MouseEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { CheckIcon, Media } from '@/shared/ui'
import {
  AUCTION_START,
  AUCTION_STEP,
  auctionPhoto,
  authenticateAreas,
  authenticatePhoto,
  consignSteps,
  exampleBuyers,
  examplePieces,
  sellSteps,
} from '../data/comingSoon.content'
import { fromMap, landPath, MAP, mapRoute, nearestPlace, toMap, type Place } from '../lib/world'

const frame =
  'relative mx-auto w-full max-w-xl overflow-hidden rounded-[4px] border border-line-gold bg-white p-5 shadow-sm'

function chip(active: boolean) {
  return cn(
    'rounded-full border px-3 py-1.5 text-[11px] transition-colors',
    active ? 'border-espresso bg-espresso text-cream' : 'border-line text-ink hover:border-ink',
  )
}

export function SellStage() {
  const [step, setStep] = useState(0)
  return (
    <div className={frame}>
      <ol className="grid gap-2 sm:grid-cols-3">
        {sellSteps.map((item, index) => (
          <li key={item.title}>
            <button
              type="button"
              aria-pressed={index === step}
              onClick={() => setStep(index)}
              className={cn(
                'h-full w-full rounded-[3px] border p-4 text-left transition-all duration-300',
                index === step ? 'border-gold bg-sand/70' : 'border-line hover:border-gold',
              )}
            >
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-full font-mono text-xs transition-colors',
                  index <= step ? 'bg-gold text-white' : 'bg-sand text-muted',
                )}
              >
                {index < step ? <CheckIcon className="size-3.5" /> : index + 1}
              </span>
              <span className="mt-3 block font-serif text-2xl text-ink">{item.title}</span>
              <span className="mt-1 block text-[11px] text-muted">{item.body}</span>
            </button>
          </li>
        ))}
      </ol>
      <div aria-hidden className="mt-5 h-1 rounded-full bg-sand">
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-500"
          style={{ width: `${((step + 1) / sellSteps.length) * 100}%` }}
        />
      </div>
    </div>
  )
}

export function AuthenticateStage({ still }: { still: boolean }) {
  const [index, setIndex] = useState(0)
  const area = authenticateAreas[index] ?? authenticateAreas[0]
  return (
    <div className={cn(frame, 'grid gap-5 sm:grid-cols-[minmax(0,300px)_auto] sm:justify-center')}>
      <div className="relative aspect-square overflow-hidden rounded-[3px]">
        <Media
          asset={authenticatePhoto}
          className="absolute inset-0"
          imageClassName="object-cover"
        />
        {!still && <span aria-hidden className="scan-line absolute inset-x-0 h-12" />}
        <span
          aria-hidden
          className="absolute size-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold-soft shadow-[0_0_0_999px_rgb(0_0_0/0.35)] transition-[left,top] duration-700"
          style={{ left: `${area.x}%`, top: `${area.y}%` }}
        />
      </div>
      <div role="group" aria-label="What to look at" className="flex flex-wrap gap-2 sm:flex-col">
        {authenticateAreas.map((item, position) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={position === index}
            onClick={() => setIndex(position)}
            className={chip(position === index)}
          >
            {item.name}
          </button>
        ))}
      </div>
    </div>
  )
}

export function AuctionStage() {
  const [bids, setBids] = useState<readonly number[]>([AUCTION_START])
  const top = bids.at(-1) ?? AUCTION_START
  return (
    <div className={cn(frame, 'grid gap-5 sm:grid-cols-[0.9fr_1fr]')}>
      <Media asset={auctionPhoto} className="aspect-square rounded-[3px]" />
      <div>
        <p className="text-[10px] tracking-[0.14em] text-gold uppercase">Example auction</p>
        <p key={top} className="bid-pop mt-1 font-mono text-3xl text-ink">
          {formatPrice(top)}
        </p>
        <p role="status" className="text-[11px] text-muted">
          {bids.length === 1 ? 'Opening bid' : `${bids.length - 1} example bids so far`}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBids([...bids, top + AUCTION_STEP])}
            className={chip(true)}
          >
            Try a bid of {formatPrice(top + AUCTION_STEP)}
          </button>
          {bids.length > 1 && (
            <button type="button" onClick={() => setBids([AUCTION_START])} className={chip(false)}>
              Start again
            </button>
          )}
        </div>
        <ul aria-hidden className="mt-4 flex h-14 items-end gap-1">
          {bids.slice(-12).map((bid) => (
            <li
              key={bid}
              className="bid-pop w-3 rounded-t-[2px] bg-gold"
              style={{
                height: `${25 + (75 * (bid - AUCTION_START)) / Math.max(AUCTION_STEP, top - AUCTION_START)}%`,
              }}
            />
          ))}
        </ul>
      </div>
    </div>
  )
}

export function ConsignStage() {
  const [step, setStep] = useState(0)
  const current = consignSteps[step]
  return (
    <div className={frame}>
      <div className="relative px-3 pt-4">
        <div aria-hidden className="absolute inset-x-8 top-[30px] h-0.5 bg-sand">
          <div
            className="h-full bg-gold transition-[width] duration-700"
            style={{ width: `${(step / (consignSteps.length - 1)) * 100}%` }}
          />
        </div>
        <ol className="relative flex justify-between">
          {consignSteps.map((item, index) => (
            <li key={item.title} className="flex w-16 flex-col items-center text-center">
              <button
                type="button"
                aria-pressed={index === step}
                aria-label={item.title}
                onClick={() => setStep(index)}
                className={cn(
                  'flex size-7 items-center justify-center rounded-full border-2 font-mono text-[10px] transition-all duration-500',
                  index <= step ? 'border-gold bg-gold text-white' : 'border-sand bg-white',
                  index === step && 'scale-125',
                )}
              >
                {index + 1}
              </button>
              <span aria-hidden className="mt-3 text-[10px] text-ink">
                {item.title}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p role="status" className="mt-6 rounded-[3px] bg-sand/70 p-4">
        <span className="block font-serif text-2xl text-ink">{current?.title}</span>
        <span className="text-[11px] text-muted">{current?.body}</span>
      </p>
      {step < consignSteps.length - 1 ? (
        <button type="button" onClick={() => setStep(step + 1)} className={cn(chip(true), 'mt-4')}>
          Next step
        </button>
      ) : (
        <button type="button" onClick={() => setStep(0)} className={cn(chip(false), 'mt-4')}>
          Start again
        </button>
      )}
    </div>
  )
}

const firstPiece: Place = { name: 'Chicago', latitude: 41.9, longitude: -87.6 }

export function MatchStage({ still }: { still: boolean }) {
  const [piece, setPiece] = useState<Place>(firstPiece)
  const buyer = nearestPlace(exampleBuyers, piece.latitude, piece.longitude)
  const at = toMap(piece.latitude, piece.longitude)

  function place(event: MouseEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    if (!box.width) return
    const { latitude, longitude } = fromMap(
      ((event.clientX - box.left) / box.width) * MAP.width,
      ((event.clientY - box.top) / box.height) * MAP.height,
    )
    setPiece({ name: 'your spot', latitude, longitude })
  }

  return (
    <div className={cn(frame, 'max-w-none')}>
      {/* The city buttons below do the same for keyboards. */}
      <svg
        aria-hidden
        viewBox={`0 0 ${MAP.width} ${MAP.height}`}
        onClick={place}
        className="w-full cursor-crosshair rounded-[3px] bg-espresso"
      >
        <path
          d={landPath}
          stroke="#b08a55"
          strokeOpacity="0.6"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {exampleBuyers.map((option) => {
          const spot = toMap(option.latitude, option.longitude)
          const matched = option.name === buyer?.name
          return (
            <g key={option.name}>
              {!matched && (
                <path
                  d={mapRoute(piece, option)}
                  fill="none"
                  stroke="#d9c4a0"
                  strokeOpacity="0.25"
                  strokeDasharray="4 6"
                />
              )}
              <circle
                cx={spot.x}
                cy={spot.y}
                r={matched ? 9 : 6}
                fill={matched ? '#fff1c9' : '#d9c4a0'}
              />
              {matched && (
                <text
                  x={Math.min(spot.x, MAP.width - 60)}
                  y={spot.y + 30}
                  fill="#fff1c9"
                  fontSize="20"
                  textAnchor="middle"
                >
                  {option.name}
                </text>
              )}
            </g>
          )
        })}
        {buyer && (
          <path
            key={`${piece.latitude},${piece.longitude}`}
            d={mapRoute(piece, buyer)}
            pathLength={1}
            fill="none"
            stroke="#fff1c9"
            strokeWidth="3"
            className={still ? undefined : 'route-draw'}
          />
        )}
        {!still && <circle cx={at.x} cy={at.y} r="10" fill="none" stroke="#fff" className="ping" />}
        <circle cx={at.x} cy={at.y} r="7" fill="#fff" />
      </svg>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-muted">A piece in</span>
        {examplePieces.map((option) => (
          <button
            key={option.name}
            type="button"
            aria-pressed={option.name === piece.name}
            onClick={() => setPiece(option)}
            className={chip(option.name === piece.name)}
          >
            {option.name}
          </button>
        ))}
      </div>
      <p role="status" className="mt-3 text-xs text-ink">
        Nearest example buyer: <strong>{buyer?.name}</strong>
      </p>
    </div>
  )
}
