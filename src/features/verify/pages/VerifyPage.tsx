import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from '@/shared/router'
import { pieceTitle } from '@/features/catalog'
import { routes } from '@/shared/config'
import { buttonStyles, imageAsset, ImageBanner, Section, TextButton, TrustStrip } from '@/shared/ui'
import { PassportNotice } from '../components/PassportNotice'
import { VerifiedResult } from '../components/VerifiedResult'
import { usePassportLookup } from '../model/usePassportLookup'

const PARAM = 'n'
const heroImage = imageAsset(
  'home/gucci-marmont-black.jpg',
  'A black quilted Gucci bag with gold hardware',
  'wine',
)
const trustPoints = [
  'Passports only open on samwabluxury.com',
  'Checked by LegitApp',
  'Every mark photographed',
  'Full refund if it’s ever found not genuine',
]

/** "Check any passport": anyone can look up a Nº and see the record we keep. */
export function VerifyPage() {
  const [params, setParams] = useSearchParams()
  const [mismatch, setMismatch] = useState(false)
  const query = params.get(PARAM) ?? ''
  const lookup = usePassportLookup(query)
  const result = lookup.status === 'ready' ? lookup.result : null

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get(PARAM) ?? '').trim()
    setMismatch(false)
    setParams(value ? { [PARAM]: value } : {})
  }

  const concierge = (label: string) => (
    <Link to={routes.concierge} className={buttonStyles({ variant: 'outline', size: 'sm' })}>
      {label}
    </Link>
  )

  return (
    <>
      <ImageBanner
        size="banner"
        image={heroImage}
        eyebrow="Verify a piece"
        title="Check any passport."
      >
        <p className="mt-3 max-w-md text-xs text-white/85">
          Type the Nº printed on the tag, or the code under its QR, or scan it with your phone. The
          record you see is the one we keep.
        </p>
        <form
          onSubmit={check}
          className="mt-5 flex max-w-md"
          role="search"
          aria-label="Check a passport"
        >
          <label className="flex flex-1 items-center gap-2 bg-white px-3 text-ink">
            <span aria-hidden className="font-mono text-[11px] text-muted">
              Nº
            </span>
            <input
              name={PARAM}
              aria-label="Passport number or code"
              defaultValue={query}
              key={query}
              placeholder="0042 17"
              className="h-10 w-full bg-transparent font-mono text-xs focus:outline-none"
            />
          </label>
          <button type="submit" className={buttonStyles({ className: 'h-10 rounded-none px-5' })}>
            Check
          </button>
        </form>
        <TextButton className="mt-2 text-[10px] text-white decoration-white/50">
          Scan the tag instead
        </TextButton>
      </ImageBanner>
      <TrustStrip points={trustPoints} />

      {lookup.status === 'loading' && (
        <p aria-busy="true" className="py-20 text-center text-xs text-muted">
          Checking the passport…
        </p>
      )}
      {lookup.status === 'error' && (
        <div role="alert" className="py-20 text-center">
          <p className="font-serif text-2xl">We couldn’t check it just now.</p>
          <TextButton className="mt-4" onClick={lookup.retry}>
            Try again
          </TextButton>
        </div>
      )}

      {result?.kind === 'verified' && !mismatch && (
        <VerifiedResult
          product={result.product}
          record={result.record}
          forSale={result.forSale}
          photos={result.photos}
          onMismatch={() => setMismatch(true)}
        />
      )}

      {result?.kind === 'verified' && mismatch && (
        <PassportNotice
          number={result.number}
          image={result.product.image}
          title={`This Nº belongs to a ${pieceTitle(result.product)}.`}
          intro="If the piece in your hands is something else, the tag may have been moved from the piece it was made for."
          notes={[
            {
              title: 'Don’t rely on the tag',
              body: 'Until we have looked, treat the tag as telling you nothing about this piece.',
            },
            {
              title: 'Send us a photo',
              body: 'Of the piece, the tag and where you saw it. We’ll look within a day.',
            },
          ]}
          action={concierge('Report a mismatch')}
        />
      )}

      {result?.kind === 'not-found' && (
        <PassportNotice
          number={result.number}
          title={`We can’t find Nº ${result.number}.`}
          intro="Check the number on the tag; the last two digits are easy to misread in low light."
          notes={[
            {
              title: 'Check the number again',
              body: 'Four digits, a space, then two. Every passport has six.',
            },
            {
              title: 'Still nothing?',
              body: 'If it was sold to you as ours, message us before you pay.',
            },
          ]}
          action={concierge('Ask the concierge')}
        />
      )}

      {result?.kind === 'closed' && (
        <PassportNotice
          number={result.number}
          pill={{ label: 'Couldn’t verify', variant: 'outline' }}
          title="We couldn’t verify this piece, so we returned it to its owner."
          intro={`This happened at intake on ${result.closedOn}. It doesn’t mean the piece is counterfeit, only that it didn’t pass our checks, so we don’t vouch for it.`}
          notes={[
            {
              title: 'Its passport is closed',
              body: 'Nothing on this passport can be used to sell it.',
            },
            { title: 'How we check', body: 'What we look at, and why some pieces don’t pass.' },
          ]}
          action={concierge('Ask the concierge')}
        />
      )}

      {result?.kind === 'sold' && (
        <PassportNotice
          number={result.number}
          pill={{ label: 'Sold', variant: 'outline' }}
          image={result.product.image}
          title={`${pieceTitle(result.product)} · sold in ${result.soldIn}.`}
          intro="The passport stays with the piece. Its new owner holds the full record in My Vault."
          notes={[
            {
              title: 'Being offered it now?',
              body: 'Ask the seller to share the passport from My Vault, then compare the photos.',
            },
            {
              title: 'Passports move with pieces',
              body: 'Each sale moves the record to the new owner.',
            },
          ]}
          action={concierge('How passports move')}
        />
      )}

      <Section tone="sand" spacing="sm" className="text-center">
        <h2 className="font-serif text-2xl">Found a passport that sends you somewhere else?</h2>
        <p className="mt-2 text-[11px] text-muted">
          It isn’t ours. Message the concierge with a photo of the tag and where you saw it.
        </p>
        <Link
          to={routes.concierge}
          className="mt-3 inline-block text-[11px] text-ink underline underline-offset-4"
        >
          Message us on WhatsApp
        </Link>
      </Section>
    </>
  )
}
