/**
 * The sell flow on placeholder data (development and tests, NEXT_PUBLIC_DATA_SOURCE=mock): drafts
 * live in memory; a photo checks for a moment, then passes, unless its file name says "blurry"
 * or "dark", so every state of S5 and S6 can be seen without the API. After the check is asked
 * for, the bag is identified, then decided, a moment apart each; `placeholderScenario` sets what
 * comes out (tests change it; development sees a passed bag with a price range).
 */
import { ApiError } from '@/shared/api/errors'
import { BAG_SHOTS } from '../data/shots'
import type {
  Authentication,
  AuthenticationRoute,
  CameraService,
  Candidate,
  DetailsChange,
  IdentityCheck,
  IdentityService,
  Outcome,
  PayoutService,
  PayoutSetup,
  Price,
  SellService,
  SellStatus,
  Slot,
  Submission,
} from './sellApi'

export interface PlaceholderScenario {
  /** How many designs the photos look like: 1 (S8.1), several (S8.2) or none (S8.3). */
  candidates: 0 | 1 | 3
  /** E71: with no design matched, whether the photos still name the house (Chanel). */
  brandKnown: boolean
  decision: Outcome['decision']
  /** Past sales, eBay asking prices (build E53), a specialist, or still being worked out. */
  price: 'ready' | 'market' | 'specialist' | 'pending'
  /** Whether the owners have published a consignment agreement. */
  agreementPublished: boolean
  /** E55: her design must go to LegitApp first, may, or can't yet (S10.5, S12). */
  authenticateFirst: 'required' | 'offered' | 'unavailable'
  /** E64: LegitApp's verdict on a bag sent with "Authenticate now" (S15). */
  authenticateNow: 'passes' | 'fails'
}

const DEFAULT_SCENARIO: PlaceholderScenario = {
  candidates: 1,
  brandKnown: false,
  decision: 'accepted',
  price: 'ready',
  agreementPublished: true,
  authenticateFirst: 'offered',
  authenticateNow: 'passes',
}

export const placeholderScenario: PlaceholderScenario = { ...DEFAULT_SCENARIO }

let checkMs = 1_200

interface Draft {
  submission: Submission
  slots: Slot[]
  checkingUntil: Map<string, number>
  identifiedAt: number | null
  decidedAt: number | null
  requested: string[]
  listingId: string | null
  /** E77: listed under 60% of the low end of the range, so staff check it first. */
  priceHeld: boolean
  /** E55: her S12 choice, and when LegitApp's pass arrives (a few seconds, in development). */
  route: '' | AuthenticationRoute
  firstCheckPassesAt: number | null
  /** E62: the model she typed when it wasn't in our list. */
  typedModel: string | null
  /** E62: S11 "Let buyers make offers", as sent with the listing. */
  takesOffers: boolean | null
  /** E64: when LegitApp answers a bag sent with "Authenticate now" while on sale. */
  authenticateNowAt: number | null
}

/** In development LegitApp answers this fast, so every S12 and S15 state can be seen. */
const LEGITAPP_MS = 4_000

const FIRST_CHECK_WORDS = {
  requested: 'We’re sending your bag’s photos to LegitApp. We’ll email you the result.',
  passed: 'LegitApp authenticated your bag. Your listing shows “Authenticated by LegitApp”.',
} as const

// As our server (E64): the same check for a bag already on sale.
const ON_SALE_WORDS = {
  requested: FIRST_CHECK_WORDS.requested,
  passed: 'LegitApp authenticated your bag. Your listing now shows “Authenticated by LegitApp”.',
  failed: 'Your bag didn’t pass LegitApp’s authentication, so we’ve taken it off sale.',
} as const

function onSaleCheck(draft: Draft): Authentication['first_check'] {
  if (draft.authenticateNowAt === null) return null
  const status =
    draft.authenticateNowAt > Date.now()
      ? 'requested'
      : placeholderScenario.authenticateNow === 'passes'
        ? 'passed'
        : 'failed'
  return {
    status,
    message: ON_SALE_WORDS[status],
    reference: status === 'requested' ? null : 'LA-2612-0533',
  }
}

function authenticationOf(draft: Draft): Authentication | null {
  const sub = draft.submission
  const onSale = onSaleCheck(draft)
  if (sub.status !== 'accepted' && sub.status !== 'listed' && !onSale) return null
  const rule = placeholderScenario.authenticateFirst
  const name = [sub.confirmed_brand?.name, sub.confirmed_product_model?.name]
    .filter(Boolean)
    .join(' ')
  const passed = draft.firstCheckPassesAt !== null && draft.firstCheckPassesAt <= Date.now()
  const status = draft.route === 'authenticate_first' ? (passed ? 'passed' : 'requested') : null
  return {
    required: rule === 'required',
    why:
      rule === 'required'
        ? `It passed our checks. The ${name || 'bag'} is among the most copied bags, so we always have it authenticated first.`
        : null,
    offered: rule !== 'unavailable',
    route: draft.route,
    first_check:
      onSale ??
      (status
        ? {
            status,
            message: FIRST_CHECK_WORDS[status],
            reference: status === 'passed' ? 'LA-2612-0417' : null,
          }
        : null),
    can_authenticate_now:
      sub.status === 'listed' &&
      draft.route === 'before_shipping' &&
      rule !== 'unavailable' &&
      draft.authenticateNowAt === null,
  }
}

const drafts = new Map<string, Draft>()

const BRANDS: Record<string, string> = {
  chanel: 'Chanel',
  hermes: 'Hermès',
  'louis-vuitton': 'Louis Vuitton',
  dior: 'Dior',
  gucci: 'Gucci',
}

const DESIGNS: Record<string, { slug: string; name: string }[]> = {
  chanel: [
    { slug: 'top-handle-flap-bag', name: 'Top Handle Flap Bag' },
    { slug: 'coco-handle', name: 'Coco Handle' },
    { slug: 'classic-flap', name: 'Classic Flap' },
    { slug: 'boy-bag', name: 'Boy Bag' },
  ],
  hermes: [
    { slug: 'birkin-30', name: 'Birkin 30' },
    { slug: 'kelly-28', name: 'Kelly 28' },
  ],
  'louis-vuitton': [{ slug: 'speedy-30', name: 'Speedy 30' }],
  dior: [{ slug: 'lady-dior', name: 'Lady Dior' }],
  gucci: [{ slug: 'jackie-1961', name: 'Jackie 1961' }],
}

const SUGGESTED: Candidate[] = [
  {
    brand: { slug: 'chanel', name: 'Chanel' },
    product_model: { slug: 'top-handle-flap-bag', name: 'Top Handle Flap Bag' },
  },
  {
    brand: { slug: 'chanel', name: 'Chanel' },
    product_model: { slug: 'coco-handle', name: 'Coco Handle' },
  },
  {
    brand: { slug: 'chanel', name: 'Chanel' },
    product_model: { slug: 'classic-flap', name: 'Classic Flap' },
  },
]

/** E77: our server's words while staff check a very low price (it never says why). */
export const PRICE_HELD_MESSAGE =
  'We’re checking your price before buyers see your bag. We’ll email you when it’s live, usually within a working day.'

const usd = (amount: number) => ({ amount, currency: 'USD' })

const FEE_BPS = 2500

function missing(): never {
  throw new ApiError({ status: 404, code: 'not_found', detail: 'Not found.' })
}

function draftOf(id: string): Draft {
  return drafts.get(id) ?? missing()
}

function designName(draft: Draft): string {
  return draft.submission.confirmed_product_model?.name ?? 'bag'
}

/** Settles photos whose check time has passed, then the identification and the decision. */
function settle(draft: Draft, now = Date.now()) {
  for (const slot of draft.slots) {
    const until = draft.checkingUntil.get(slot.code)
    if (slot.state !== 'checking' || until === undefined || until > now || !slot.photo) continue
    const name = slot.photo.id
    const reason = /blur/i.test(name) ? 'too_blurry' : /dark/i.test(name) ? 'too_dark' : null
    slot.state = reason ? 'retake' : 'ok'
    slot.photo = { ...slot.photo, quality_status: reason ? 'retake' : 'ok', reason, message: null }
    draft.checkingUntil.delete(slot.code)
  }
  const sub = draft.submission
  if (sub.status === 'draft' || sub.status === 'retake_needed') {
    // As our server (E54c): only a needed photo makes it "retake needed".
    sub.status = draft.slots.some((slot) => slot.state === 'retake' && slot.is_required)
      ? 'retake_needed'
      : 'draft'
    sub.can_change = true
  }
  if (sub.status === 'checking' && draft.decidedAt !== null && draft.decidedAt <= now) {
    decide(draft)
  }
  // As our server (E64): a bag on sale that fails LegitApp is taken off sale and declined.
  if (sub.status === 'listed' && onSaleCheck(draft)?.status === 'failed') {
    sub.status = 'declined'
  }
}

function decide(draft: Draft) {
  const sub = draft.submission
  draft.decidedAt = null
  // A bag sent back after more photos is decided on the retakes: it passes.
  const decision = draft.requested.length > 0 ? 'accepted' : placeholderScenario.decision
  draft.requested = []
  if (decision === 'more_photos_needed') {
    draft.requested = ['brand_stamp', 'date_code']
    for (const slot of draft.slots) {
      if (!draft.requested.includes(slot.code) || !slot.photo) continue
      slot.state = 'retake'
      slot.photo = {
        ...slot.photo,
        reason: 'needs_more_evidence',
        message: `We couldn’t see enough detail in your ${slot.name.toLowerCase()} photo. Please take it again in daylight.`,
      }
    }
    sub.status = 'more_photos_needed'
    sub.can_change = true
    return
  }
  sub.status = decision
}

function outcomeOf(draft: Draft): Outcome | null {
  const sub = draft.submission
  const year = sub.production_year ? ` and ${sub.production_year}` : ''
  const base = {
    reasons: [],
    confidence_label: null,
    requested_slots: [],
    answer_within_minutes: null,
  }
  switch (sub.status) {
    case 'in_review':
      return {
        ...base,
        decision: 'in_review',
        message: 'Our team is taking a closer look. We’ll tell you within 60 minutes.',
        answer_within_minutes: 60,
      }
    case 'accepted':
      return {
        ...base,
        decision: 'accepted',
        message: `Your ${designName(draft)} passed our pre-check.`,
        confidence_label: 'Strong match',
        reasons: [
          { code: 'photos_clear', sentence: 'All required photos were clear.' },
          {
            code: 'matches_reference',
            sentence: `It matches our reference photos of the ${designName(draft)}.`,
          },
          {
            code: 'details_consistent',
            sentence: 'The details we check match what we expect for this model.',
          },
          {
            code: 'date_code_format',
            sentence: `The date code is in the format we expect for this model${year}.`,
          },
        ],
      }
    case 'declined':
      if (draft.authenticateNowAt !== null) {
        return {
          ...base,
          decision: 'declined',
          message: `Your ${designName(draft)} didn’t pass LegitApp’s authentication, so we’ve taken it off sale. If you think this is wrong, contact us.`,
        }
      }
      return {
        ...base,
        decision: 'declined',
        message: 'We can’t accept this bag.',
        reasons: [
          {
            code: 'details_dont_match',
            sentence: 'Some details don’t match what we expect from this model.',
          },
        ],
      }
    case 'more_photos_needed':
      return {
        ...base,
        decision: 'more_photos_needed',
        message: 'We couldn’t see enough detail to finish the check.',
        requested_slots: [...draft.requested],
      }
    default:
      return null
  }
}

function priceOf(draft: Draft): Price | null {
  if (draft.submission.status !== 'accepted' && draft.submission.status !== 'listed') return null
  if (placeholderScenario.price === 'pending') {
    return {
      status: 'pending',
      set_by: null,
      low: null,
      typical: null,
      high: null,
      message: 'We’re working out your price range. It takes a minute or two.',
      reasons: [],
      market_asking: null,
    }
  }
  if (placeholderScenario.price === 'specialist') {
    return {
      status: 'specialist',
      set_by: null,
      low: null,
      typical: null,
      high: null,
      message:
        'There aren’t enough recent sales of this bag for us to suggest a price. A pricing ' +
        'specialist will set your range; we’ll show it here.',
      reasons: [],
      market_asking: null,
    }
  }
  if (placeholderScenario.price === 'market') {
    return {
      status: 'ready',
      set_by: 'market_asking',
      low: usd(450_000),
      typical: usd(500_000),
      high: usd(560_000),
      message:
        `Based on what sellers are asking for the ${designName(draft)} in Excellent condition ` +
        'on eBay right now. These are asking prices, not sales.',
      reasons: [],
      market_asking: {
        low: usd(450_000),
        high: usd(560_000),
        label: 'Listed on eBay now (asking prices, not sales)',
      },
    }
  }
  return {
    status: 'ready',
    set_by: 'recent_sales',
    low: usd(420_000),
    typical: usd(480_000),
    high: usd(540_000),
    message: `Based on 12 sales of the ${designName(draft)} in Excellent condition over the last 12 months.`,
    reasons: [
      { code: 'dust_bag', label: 'Dust bag included', direction: 'up' },
      { code: 'authenticity_card', label: 'Authenticity card included', direction: 'up' },
    ],
    market_asking: null,
  }
}

function statusOf(draft: Draft): SellStatus {
  settle(draft)
  const sub = draft.submission
  const open =
    sub.status === 'draft' || sub.status === 'retake_needed' || sub.status === 'more_photos_needed'
  const needed = (slot: Slot) =>
    (slot.is_required && !(slot.code === 'date_code' && sub.serial_not_found)) ||
    draft.requested.includes(slot.code)
  const missingSlots = draft.slots
    .filter((slot) => needed(slot) && (slot.state === 'missing' || slot.state === 'retake'))
    .map((slot) => slot.code)
  // As our server (E54c): a retake on an optional photo doesn't hold up the check.
  const busy = draft.slots.some(
    (slot) => slot.state === 'checking' || (slot.state === 'retake' && slot.is_required),
  )
  const identified = draft.identifiedAt !== null && draft.identifiedAt <= Date.now()
  const count = placeholderScenario.candidates
  return {
    id: sub.id,
    status: sub.status,
    slots: draft.slots.map((slot) => ({ ...slot })),
    missing_slots: missingSlots,
    ready_to_check: open && missingSlots.length === 0 && !busy,
    identification: identified
      ? {
          candidates: SUGGESTED.slice(0, count),
          claimed_rank: null,
          suggested_brand: count > 0 || placeholderScenario.brandKnown ? SUGGESTED[0]!.brand : null,
          confirmed:
            sub.confirmed_brand && sub.confirmed_product_model
              ? { brand: sub.confirmed_brand, product_model: sub.confirmed_product_model }
              : null,
          needs_confirmation:
            sub.confirmed_product_model === null &&
            sub.status === 'checking' &&
            draft.typedModel === null,
          typed_model: draft.typedModel,
        }
      : null,
    outcome: outcomeOf(draft),
    price: priceOf(draft),
    authentication: authenticationOf(draft),
    listing_id: draft.listingId,
    listing_held: draft.priceHeld,
    listing_held_message: draft.priceHeld ? PRICE_HELD_MESSAGE : null,
  }
}

function preview(priceMinor: number) {
  const fee = Math.round((priceMinor * FEE_BPS) / 10_000)
  return {
    price: usd(priceMinor),
    fee_bps: FEE_BPS,
    fee: usd(fee),
    you_receive: usd(priceMinor - fee),
  }
}

export const AGREEMENT_POINTS = [
  { code: 'samwab_fee', text: 'Samwab’s fee is taken from the sale price.' },
  {
    code: 'failed_sale_fee',
    text: 'A 5% fee applies only if the sale fails through my fault (a fake, a different bag, or not shipping in time).',
  },
  { code: 'tag_and_fingerprint', text: 'My bag will carry a Samwab tag and be fingerprinted.' },
  { code: 'independent_couriers', text: 'I ship through an independent courier.' },
  { code: 'payout_timing', text: 'I’m paid after the buyer’s return window ends.' },
]

export const placeholderSell: SellService = {
  async wake() {},
  async mine() {
    return [...drafts.values()]
      .map((draft) => {
        settle(draft)
        return { ...draft.submission, listing_held: draft.priceHeld }
      })
      .reverse()
  },
  async start(category, brand) {
    if (category !== 'bags') {
      throw new ApiError({
        status: 422,
        code: 'category_not_offered',
        detail: 'We take bags only for now.',
      })
    }
    const id = crypto.randomUUID()
    const submission: Submission = {
      id,
      status: 'draft',
      category: { slug: 'bags', name: 'Bags' },
      claimed_brand: brand ? { slug: brand, name: BRANDS[brand] ?? brand } : null,
      claimed_product_model: null,
      confirmed_brand: null,
      confirmed_product_model: null,
      size_label: '',
      colour: '',
      material: '',
      production_year: null,
      has_serial_code: false,
      serial_not_found: false,
      declared_condition: null,
      declared_repairs: '',
      completeness: [],
      can_change: true,
      created_at: new Date().toISOString(),
      submitted_at: null,
    }
    const slots: Slot[] = BAG_SHOTS.map((shot) => ({
      code: shot.code,
      name: shot.name,
      instructions: shot.instructions,
      is_required: shot.required,
      benefit: 'benefit' in shot ? shot.benefit : null,
      min_long_edge: 2000,
      state: 'missing',
      photo: null,
    }))
    drafts.set(id, {
      submission,
      slots,
      checkingUntil: new Map(),
      identifiedAt: null,
      decidedAt: null,
      requested: [],
      listingId: null,
      priceHeld: false,
      route: '',
      firstCheckPassesAt: null,
      typedModel: null,
      takesOffers: null,
      authenticateNowAt: null,
    })
    return { ...submission }
  },
  async get(id) {
    const draft = draftOf(id)
    settle(draft)
    return { ...draft.submission }
  },
  async status(id) {
    return statusOf(draftOf(id))
  },
  async change(id, change: DetailsChange) {
    const draft = draftOf(id)
    if (!draft.submission.can_change) {
      throw new ApiError({
        status: 409,
        code: 'submission_locked',
        detail: 'Your bag is being checked, so its details can’t change now.',
      })
    }
    const {
      serial_code: serial,
      claimed_brand: brand,
      claimed_product_model: model,
      ...rest
    } = change
    Object.assign(draft.submission, rest)
    if (serial !== undefined) draft.submission.has_serial_code = serial.trim() !== ''
    if (brand !== undefined) {
      draft.submission.claimed_brand = brand ? { slug: brand, name: BRANDS[brand] ?? brand } : null
    }
    if (model !== undefined) {
      draft.submission.claimed_product_model = model ? { slug: model, name: model } : null
    }
    return { ...draft.submission }
  },
  async upload(id, code, photo) {
    const draft = draftOf(id)
    const slot = draft.slots.find((each) => each.code === code)
    if (!slot) {
      throw new ApiError({
        status: 422,
        code: 'unknown_slot',
        detail: 'That photo isn’t on the list.',
      })
    }
    const url = typeof URL.createObjectURL === 'function' ? URL.createObjectURL(photo) : ''
    slot.state = 'checking'
    slot.photo = { id: photo.name, url, quality_status: 'pending', reason: null, message: null }
    draft.checkingUntil.set(code, Date.now() + checkMs)
    return { ...slot }
  },
  async check(id) {
    const draft = draftOf(id)
    const status = statusOf(draft)
    if (!status.ready_to_check) {
      throw new ApiError({
        status: 422,
        code: 'required_shots_missing',
        detail: 'Some needed photos are missing.',
      })
    }
    const sub = draft.submission
    const again = sub.confirmed_product_model !== null
    sub.status = 'checking'
    sub.can_change = false
    sub.submitted_at = new Date().toISOString()
    if (again) {
      // Asked for more photos: the design is known, so the check goes straight on.
      draft.decidedAt = Date.now() + checkMs
    } else {
      draft.identifiedAt = Date.now() + checkMs
    }
    return { ...sub }
  },
  async identify(id, brand, productModel) {
    const draft = draftOf(id)
    const sub = draft.submission
    if (sub.status !== 'checking') {
      throw new ApiError({
        status: 409,
        code: 'submission_locked',
        detail: 'This bag isn’t waiting for its design.',
      })
    }
    const design = DESIGNS[brand]?.find((each) => each.slug === productModel)
    if (!design) {
      throw new ApiError({
        status: 400,
        code: 'validation_error',
        detail: 'We don’t know this design for that house.',
      })
    }
    sub.confirmed_brand = { slug: brand, name: BRANDS[brand] ?? brand }
    sub.confirmed_product_model = { ...design }
    draft.decidedAt = Date.now() + checkMs
    return statusOf(draft)
  },
  async nameModel(id, brand, typedModel) {
    const draft = draftOf(id)
    const sub = draft.submission
    if (sub.status !== 'checking') {
      throw new ApiError({
        status: 409,
        code: 'submission_locked',
        detail: 'This bag isn’t waiting for its design.',
      })
    }
    const name = typedModel.trim().replace(/\s+/g, ' ')
    if (name.length < 2 || !BRANDS[brand]) {
      throw new ApiError({
        status: 400,
        code: 'validation_error',
        detail: 'Type the model’s name, as you know it.',
      })
    }
    // As our server (E62): a specialist matches it, so the bag goes to staff review.
    sub.confirmed_brand = { slug: brand, name: BRANDS[brand] ?? brand }
    sub.confirmed_product_model = null
    draft.typedModel = name
    draft.decidedAt = null
    sub.status = 'in_review'
    return statusOf(draft)
  },
  async designs(brand) {
    return [...(DESIGNS[brand] ?? [])].sort((a, b) => a.name.localeCompare(b.name))
  },
  async payoutPreview(id, priceMinor) {
    const draft = draftOf(id)
    if (draft.submission.status !== 'accepted') {
      throw new ApiError({ status: 409, code: 'price_not_ready', detail: 'No price yet.' })
    }
    return preview(priceMinor)
  },
  async agreementPoints() {
    return AGREEMENT_POINTS.map((point) => ({ ...point }))
  },
  async agreement() {
    return placeholderScenario.agreementPublished
      ? { version: '1.0', title: 'Consignment agreement' }
      : null
  },
  async list(id, request) {
    const draft = draftOf(id)
    if (draft.submission.status !== 'accepted') {
      throw new ApiError({
        status: 409,
        code: 'not_ready_to_list',
        detail: 'This bag can’t be listed yet.',
      })
    }
    if (request.floor_minor !== null && request.floor_minor > request.ask_minor) {
      throw new ApiError({
        status: 422,
        code: 'floor_above_ask',
        detail: 'Your lowest price can’t be above your asking price.',
      })
    }
    // As our server (E55): an authenticate-first bag needs LegitApp's pass to be listed.
    const authentication = authenticationOf(draft)
    if (
      (authentication?.required || draft.route === 'authenticate_first') &&
      authentication?.first_check?.status !== 'passed'
    ) {
      throw new ApiError({
        status: 409,
        code: 'authentication_first_pending',
        detail: 'Your bag is with LegitApp. We’ll list it as soon as it passes.',
      })
    }
    // As our server (E59), when her ID is required: Stripe confirmed it first.
    if (identity.required && identityCheck().state !== 'verified') {
      throw new ApiError({
        status: 409,
        code: 'identity_not_verified',
        detail: 'Confirm it’s you to list it: a photo of your ID and a selfie, on Stripe’s page.',
      })
    }
    // As our server (E58), when payouts are required: both S13 rows done first.
    if (payouts.required && !payoutSetup().ready_to_list) {
      throw new ApiError({
        status: 409,
        code: 'payouts_not_set_up',
        detail: 'Set up payouts to list it. Your earlier steps are saved.',
      })
    }
    // As our server (E77): under 60% of the low end of the range, staff check it first.
    const low = priceOf(draft)?.low?.amount
    draft.priceHeld = typeof low === 'number' && request.ask_minor < 0.6 * low
    draft.submission.status = 'listed'
    draft.listingId = crypto.randomUUID()
    draft.takesOffers = request.takes_offers ?? true
    return statusOf(draft)
  },
  async authenticate(id, route) {
    const draft = draftOf(id)
    const rule = placeholderScenario.authenticateFirst
    if (draft.submission.status !== 'accepted') {
      throw new ApiError({
        status: 409,
        code: 'not_ready_to_list',
        detail: 'This bag can’t be listed yet.',
      })
    }
    if (draft.firstCheckPassesAt !== null && draft.firstCheckPassesAt <= Date.now()) {
      throw new ApiError({
        status: 409,
        code: 'authentication_route_locked',
        detail: 'LegitApp already has your bag, so this can’t change now.',
      })
    }
    if (route === 'before_shipping' && rule === 'required') {
      throw new ApiError({
        status: 409,
        code: 'authenticate_first_required',
        detail: 'This bag needs to be authenticated by LegitApp before we can list it.',
      })
    }
    if (route === 'authenticate_first' && rule === 'unavailable') {
      throw new ApiError({
        status: 409,
        code: 'authenticate_first_unavailable',
        detail: 'Authenticating first isn’t available for this model yet.',
      })
    }
    draft.route = route
    draft.firstCheckPassesAt = route === 'authenticate_first' ? Date.now() + LEGITAPP_MS : null
    return statusOf(draft)
  },
  async authenticateNow(id) {
    const draft = draftOf(id)
    if (!authenticationOf(draft)?.can_authenticate_now) {
      throw new ApiError({
        status: 409,
        code: 'authenticate_now_unavailable',
        detail: 'This bag can’t be sent for authentication now.',
      })
    }
    draft.authenticateNowAt = Date.now() + LEGITAPP_MS
    return statusOf(draft)
  },
}

// ---------- the live camera (placeholder of backend E54) ----------

interface PlaceholderSession {
  submissionId: string
  code: string
  token: string
  key: string | null
  device: string | null
  startedAt: number
  lastSeen: number
  endedAt: number | null
  photosTaken: number
  codePhotoTaken: boolean
  checks: { number: number; prompt: string; after: number; asked: number | null; done: boolean }[]
}

const SESSION_MS = 30 * 60_000
const ASLEEP_MS = 30_000
const sessions = new Map<string, PlaceholderSession>()

/** In the placeholder, the two random checks come after the 2nd and 5th photos. */
export const PLACEHOLDER_POSES = [
  'Turn the bag to show its base, then take the photo.',
  'Hold the bag up by its handle with one hand, then take the photo.',
]
/** Asked when a check's time runs out (our server picks one of its six poses). */
export const PLACEHOLDER_NEW_POSE = 'Put your open hand flat next to the bag, then take the photo.'
/** As our server (E54a): her phone counts down 20 seconds; the server allows 30. */
export const POSE_SECONDS = 20
const POSE_GRACE_MS = 30_000

function cameraError(status: number, code: string, detail: string): never {
  throw new ApiError({ status, code, detail })
}

function sessionState(session: PlaceholderSession | undefined, now = Date.now()) {
  if (!session) return 'none' as const
  if (session.endedAt !== null) return 'ended' as const
  if (now >= session.startedAt + SESSION_MS) return 'expired' as const
  if (session.key === null) return 'waiting' as const
  return now - session.lastSeen > ASLEEP_MS ? ('asleep' as const) : ('connected' as const)
}

function secondsLeft(session: PlaceholderSession) {
  if (session.endedAt !== null) return 0
  return Math.max(0, Math.floor((session.startedAt + SESSION_MS - Date.now()) / 1000))
}

function stampOf(code: string, at = new Date()) {
  const month = at.toLocaleString('en-US', { month: 'short' }).toUpperCase()
  const time = at.toTimeString().slice(0, 5)
  return `${code} · ${at.getDate()} ${month} ${time} · SAMWAB CAMERA`
}

function monitorOf(id: string) {
  const draft = draftOf(id)
  settle(draft)
  const session = sessions.get(id)
  const latest = [...draft.slots].reverse().find((slot) => slot.photo?.stamp)
  return {
    state: sessionState(session),
    code: session?.code ?? null,
    device: session?.device ?? null,
    expires_at: session ? new Date(session.startedAt + SESSION_MS).toISOString() : null,
    seconds_left: session ? secondsLeft(session) : 0,
    photos_taken: session?.photosTaken ?? 0,
    slots_done: draft.slots.filter((slot) => slot.photo).length,
    slots_total: draft.slots.length,
    latest:
      latest?.photo && session
        ? {
            slot: latest.code,
            name: latest.name,
            url: latest.photo.url,
            stamp: latest.photo.stamp ?? '',
          }
        : null,
    checks: (session?.checks ?? []).map((check) => ({
      number: check.number,
      status: check.done ? 'done' : check.asked !== null ? 'asked' : 'waiting',
    })) as { number: number; status: 'waiting' | 'asked' | 'done' }[],
  }
}

function byKey(key: string): PlaceholderSession {
  const session = [...sessions.values()].find((each) => each.key !== null && each.key === key)
  if (!session) {
    cameraError(
      403,
      'camera_key_invalid',
      'This phone isn’t the camera any more: the session was reconnected or ended. Open the camera again from your bag’s photos page.',
    )
  }
  const state = sessionState(session)
  if (state === 'ended' || state === 'expired') {
    cameraError(
      410,
      'camera_session_over',
      'This camera session has ended. Start a new one on your computer.',
    )
  }
  session.lastSeen = Date.now()
  return session
}

function dueCheck(session: PlaceholderSession) {
  return session.checks.find((check) => !check.done && check.after <= session.photosTaken) ?? null
}

function phoneOf(session: PlaceholderSession) {
  const draft = draftOf(session.submissionId)
  settle(draft)
  const check = dueCheck(session)
  if (check && check.asked !== null && Date.now() - check.asked > POSE_GRACE_MS) {
    // Time ran out: a new pose, asked now (as our server does on the phone's next call).
    check.prompt =
      check.prompt === PLACEHOLDER_NEW_POSE ? PLACEHOLDER_POSES[0]! : PLACEHOLDER_NEW_POSE
    check.asked = null
  }
  if (check && check.asked === null) check.asked = Date.now()
  return {
    code: session.code,
    expires_at: new Date(session.startedAt + SESSION_MS).toISOString(),
    seconds_left: secondsLeft(session),
    submission_id: session.submissionId,
    first_slot: draft.slots[0]?.code ?? '',
    code_photo_taken: session.codePhotoTaken,
    photos_taken: session.photosTaken,
    check:
      check && check.asked !== null
        ? {
            number: check.number,
            prompt: check.prompt,
            seconds: POSE_SECONDS,
            asked_at: new Date(check.asked).toISOString(),
          }
        : null,
    slots: draft.slots.map((slot) => ({ ...slot })),
  }
}

export const placeholderCamera: CameraService = {
  async start(id) {
    draftOf(id)
    const old = sessions.get(id)
    if (old && old.endedAt === null) old.endedAt = Date.now()
    const token = `token-${crypto.randomUUID()}`
    sessions.set(id, {
      submissionId: id,
      // A code our server could give: only ACDEFHJKMNPRTUVWXY3479 (no Q, O, 0, I, 1…).
      code: '7K4R',
      token,
      key: null,
      device: null,
      startedAt: Date.now(),
      lastSeen: Date.now(),
      endedAt: null,
      photosTaken: 0,
      codePhotoTaken: false,
      checks: PLACEHOLDER_POSES.map((prompt, index) => ({
        number: index + 1,
        prompt,
        after: index === 0 ? 2 : 5,
        asked: null,
        done: false,
      })),
    })
    return {
      ...monitorOf(id),
      pair_url: `${typeof window === 'undefined' ? '' : window.location.origin}/sell/camera/${token}`,
      pair_token: token,
    }
  },
  async monitor(id) {
    return monitorOf(id)
  },
  async end(id) {
    const session = sessions.get(id)
    if (session && session.endedAt === null) session.endedAt = Date.now()
    return monitorOf(id)
  },
  async reconnect(id) {
    const session = sessions.get(id)
    const state = session ? sessionState(session) : 'none'
    if (!session || state === 'ended' || state === 'expired' || state === 'none') {
      cameraError(
        409,
        'camera_session_not_open',
        'There’s no camera session open for this bag. Start a new one.',
      )
    }
    // As our server: a new link, and the phone that was the camera stops being it.
    const token = `token-${crypto.randomUUID()}`
    session.token = token
    session.key = null
    session.device = null
    session.lastSeen = Date.now()
    return {
      ...monitorOf(id),
      pair_url: `${typeof window === 'undefined' ? '' : window.location.origin}/sell/camera/${token}`,
      pair_token: token,
    }
  },
  async pair(token) {
    const session = [...sessions.values()].find((each) => each.token === token)
    if (!session) {
      cameraError(
        404,
        'camera_link_invalid',
        'This camera link isn’t valid. Scan the code on your computer again.',
      )
    }
    const state = sessionState(session)
    if (state === 'ended' || state === 'expired') {
      cameraError(
        410,
        'camera_session_over',
        'This camera session has ended. Start a new one on your computer.',
      )
    }
    if (session.key !== null) {
      cameraError(
        409,
        'camera_already_paired',
        'This link has already been used. Open the camera again from your bag’s photos page, or tap “Reconnect my phone” on your computer.',
      )
    }
    session.key = `key-${crypto.randomUUID()}`
    session.device = 'iPhone'
    session.lastSeen = Date.now()
    return { ...phoneOf(session), camera_key: session.key }
  },
  async phone(key) {
    return phoneOf(byKey(key))
  },
  async shoot(key, code, photo) {
    const session = byKey(key)
    if (dueCheck(session)) {
      cameraError(409, 'pose_check_due', 'Take the random check first. It’s on your screen now.')
    }
    const first = draftOf(session.submissionId).slots[0]?.code
    if (!session.codePhotoTaken && code !== first) {
      cameraError(
        409,
        'code_photo_first',
        'Start with the first photo: the bag with your session code written on paper next to it.',
      )
    }
    const slot = await placeholderSell.upload(session.submissionId, code, photo)
    const draft = draftOf(session.submissionId)
    const kept = draft.slots.find((each) => each.code === code)
    if (kept?.photo) kept.photo = { ...kept.photo, stamp: stampOf(session.code) }
    session.photosTaken += 1
    session.codePhotoTaken = true
    return { ...slot, photo: kept?.photo ?? slot.photo }
  },
  async check(key) {
    const session = byKey(key)
    const check = dueCheck(session)
    if (!check || check.asked === null) {
      cameraError(409, 'pose_check_not_asked', 'There’s no random check to take right now.')
    }
    check.done = true
    return phoneOf(session)
  },
}

/** For tests: the placeholder camera session of a bag, to change its clock. */
export function placeholderSession(id: string) {
  return sessions.get(id)
}

/** For tests: how long the next checks take (photos, identification, decision). */
export function setPlaceholderDelay(ms: number) {
  checkMs = ms
}

// ---------- S13 payouts (placeholder of backend E58) ----------

/** How long Stripe "checks" her bank in development, after she comes back from its form. */
let payoutCheckMs = 3_000

interface PlaceholderPayouts {
  /** When she "finished" Stripe's form; null before. */
  submittedAt: number | null
  cardSaved: boolean
  /** The test asks for a server that refuses to list without payouts. */
  required: boolean
}

const payouts: PlaceholderPayouts = { submittedAt: null, cardSaved: false, required: false }

function payoutSetup(): PayoutSetup {
  const submitted = payouts.submittedAt
  const state: PayoutSetup['payout_account']['state'] =
    submitted === null
      ? 'not_set_up'
      : Date.now() - submitted < payoutCheckMs
        ? 'checking'
        : 'set_up'
  const card = payouts.cardSaved
  return {
    payout_account: {
      state,
      started: submitted !== null,
      bank_name: submitted === null ? '' : 'STRIPE TEST BANK',
      bank_last4: submitted === null ? '' : '0912',
      currency: state === 'set_up' ? 'USD' : '',
    },
    card: card
      ? { state: 'saved', brand: 'Visa', last4: '4417' }
      : { state: 'not_set_up', brand: '', last4: '' },
    ready_to_list: state === 'set_up' && card,
    required_to_list: payouts.required,
  }
}

/** No Stripe in development: "Set up with Stripe" comes straight back, as if she had filled it in. */
export const placeholderPayouts: PayoutService = {
  cards: 'placeholder',
  async get() {
    return payoutSetup()
  },
  async accountLink(returnTo) {
    payouts.submittedAt ??= Date.now()
    return `${returnTo}${returnTo.includes('?') ? '&' : '?'}payouts=back`
  },
  async startCard() {
    return 'seti_placeholder_secret_placeholder'
  },
  async cardDone(setupIntentId) {
    if (setupIntentId !== 'seti_placeholder') {
      throw new ApiError({ status: 404, code: 'not_found', detail: 'We couldn’t find that card.' })
    }
    payouts.cardSaved = true
    return payoutSetup()
  },
}

// ---------- S1.3 ID check (placeholder of backend E59) ----------

const identity = { sentAt: null as number | null, required: false, checkMs: 3_000 }

function identityCheck(): IdentityCheck {
  const sent = identity.sentAt
  return {
    state:
      sent === null
        ? 'not_started'
        : Date.now() - sent < identity.checkMs
          ? 'processing'
          : 'verified',
    problem: '',
    required_to_list: identity.required,
  }
}

/** No Stripe in development: its page comes straight back, as if she had sent her ID. */
export const placeholderIdentity: IdentityService = {
  async get() {
    return identityCheck()
  },
  async start(returnTo) {
    identity.sentAt ??= Date.now()
    return `${returnTo}${returnTo.includes('?') ? '&' : '?'}identity=back`
  },
}

/** For tests: ID required to list, and how long Stripe takes to check it. */
export function setPlaceholderIdentity(change: { required?: boolean; checkMs?: number }) {
  if (change.required !== undefined) identity.required = change.required
  if (change.checkMs !== undefined) identity.checkMs = change.checkMs
}

/** For tests: payouts required to list, and how long the bank check takes. */
export function setPlaceholderPayouts(change: {
  required?: boolean
  checkMs?: number
  done?: boolean
}) {
  if (change.required !== undefined) payouts.required = change.required
  if (change.checkMs !== undefined) payoutCheckMs = change.checkMs
  if (change.done) {
    payouts.submittedAt = 0
    payouts.cardSaved = true
  }
}

/** For tests: forget every placeholder draft, how long checks take, and the scenario. */
export function resetPlaceholderSell(checkingMs = 1_200) {
  drafts.clear()
  sessions.clear()
  Object.assign(payouts, { submittedAt: null, cardSaved: false, required: false })
  Object.assign(identity, { sentAt: null, required: false, checkMs: 3_000 })
  payoutCheckMs = 3_000
  checkMs = checkingMs
  Object.assign(placeholderScenario, DEFAULT_SCENARIO)
}
