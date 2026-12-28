/**
 * The sell flow's API (backend E38–E44, OpenAPI `/api/v1/sell/…`). Types follow the API's
 * description; `SellService` is the same surface for the real API and the placeholder data.
 */
// Direct imports: these modules have no React in them.
import { apiRequest } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { fetchUpTo } from '@/shared/api/pagination'

export interface Named {
  slug: string
  name: string
}

export interface Money {
  amount: number
  currency: string
}

export type SubmissionStatus =
  | 'draft'
  | 'checking'
  | 'retake_needed'
  | 'more_photos_needed'
  | 'in_review'
  | 'accepted'
  | 'declined'
  | 'listed'
  | 'withdrawn'

export type Completeness =
  'dust_bag' | 'box' | 'receipt' | 'authenticity_card' | 'padlock_keys' | 'extra_strap'

export interface Submission {
  id: string
  status: SubmissionStatus
  category: Named | null
  claimed_brand: Named | null
  claimed_product_model: Named | null
  confirmed_brand: Named | null
  confirmed_product_model: Named | null
  size_label: string
  colour: string
  material: string
  production_year: number | null
  has_serial_code: boolean
  serial_not_found: boolean
  declared_condition: string | null
  declared_repairs: string
  completeness: Completeness[]
  /** Photos and details can still change (draft, retake needed, more photos needed). */
  can_change: boolean
  /** E78: listed, but we're checking her price before buyers see it. Missing before E78. */
  listing_held?: boolean
  created_at: string
  submitted_at: string | null
}

export type SlotState = 'missing' | 'checking' | 'ok' | 'retake'

export interface SlotPhoto {
  id: string
  url: string
  quality_status: 'pending' | 'ok' | 'retake'
  /** A quality reason code: too_blurry, too_dark, reused_photo… */
  reason: string | null
  /** The API's own sentence: the slot and the fix. */
  message: string | null
  /** A live camera photo's stamp, "7K4R · 12 DEC 14:07 · SAMWAB CAMERA" (build E54). */
  stamp?: string | null
}

export interface Slot {
  code: string
  name: string
  instructions: string
  is_required: boolean
  /** For an optional slot: what it adds. */
  benefit: string | null
  min_long_edge: number
  state: SlotState
  photo: SlotPhoto | null
}

export interface Candidate {
  brand: Named
  product_model: Named
}

export interface Identification {
  candidates: Candidate[]
  claimed_rank: number | null
  /** E71: the house the photos point to, even when no model matched; fills her Brand box. */
  suggested_brand?: Named | null
  confirmed: Candidate | null
  needs_confirmation: boolean
  /** E62: the model she typed when it wasn't in our list; a specialist matches it. */
  typed_model?: string | null
}

export interface Outcome {
  decision: 'accepted' | 'in_review' | 'more_photos_needed' | 'declined'
  message: string
  reasons: { code: string; sentence: string }[]
  confidence_label: string | null
  requested_slots: string[]
  answer_within_minutes: number | null
}

/**
 * Her suggested range (S11). `pending`: the price service is working it out (a minute or two;
 * the draft is read again until it isn't). `specialist`: a pricing specialist sets it; `message`
 * says why. `set_by` names the source; `message` always says it in words (build E53).
 */
export interface Price {
  status: 'ready' | 'pending' | 'specialist'
  set_by: 'recent_sales' | 'market_asking' | 'price_model' | 'specialist' | null
  low: Money | null
  typical: Money | null
  high: Money | null
  message: string
  reasons: { code: string; label: string; direction: 'up' | 'down' }[]
  /** What sellers ask on eBay now, shown only with its own `label`: asking prices, never sales. */
  market_asking?: MarketAsking | null
}

export interface MarketAsking {
  low: Money
  high: Money
  label: string
}

export type AuthenticationRoute = 'authenticate_first' | 'before_shipping'

/** How her bag is authenticated (E55; S10.5, S12, S15). Null before it is accepted. */
export interface Authentication {
  /** It must pass LegitApp before it is listed (S10.5). */
  required: boolean
  /** S10.5's "Why", when required. */
  why: string | null
  /** She may choose "Authenticate first"; false: not available for this model yet. */
  offered: boolean
  /** Her choice (S12); empty until she chooses. */
  route: '' | AuthenticationRoute
  first_check: {
    status: 'requested' | 'with_legitapp' | 'passed' | 'failed'
    message: string
    reference: string | null
  } | null
  /**
   * E64 (S15): her live bag, listed to be authenticated before shipping, may be sent to LegitApp
   * now; it stays on sale meanwhile. Absent on servers before E64.
   */
  can_authenticate_now?: boolean
}

export interface SellStatus {
  id: string
  status: SubmissionStatus
  slots: Slot[]
  missing_slots: string[]
  ready_to_check: boolean
  identification: Identification | null
  outcome: Outcome | null
  price: Price | null
  /** E55; missing from a server before E55. */
  authentication?: Authentication | null
  listing_id: string | null
  /**
   * E77: listed, but staff check a price far under our range before buyers see it. Show
   * `listing_held_message`, not "live", and don't link to the listing. Missing before E77.
   */
  listing_held?: boolean
  listing_held_message?: string | null
}

export interface DetailsChange {
  claimed_brand?: string | null
  claimed_product_model?: string | null
  size_label?: string
  colour?: string
  material?: string
  production_year?: number | null
  serial_code?: string
  serial_not_found?: boolean
  declared_condition?: string
  declared_repairs?: string
  completeness?: Completeness[]
}

export interface PayoutPreview {
  price: Money
  /** Samwab's fee in basis points: 2500 = 25%. */
  fee_bps: number
  fee: Money
  you_receive: Money
}

export interface AgreementPoint {
  code: string
  text: string
}

/** The consignment agreement in force: she signs this version (S14). */
export interface Agreement {
  version: string
  title: string
}

export interface ListRequest {
  ask_minor: number
  floor_minor: number | null
  agreement_version: string
  signed_name: string
  agreed: string[]
  /** S11 "Let buyers make offers" (E62); the API's default is on. */
  takes_offers?: boolean
}

/** A design she can pick herself (S8 "Which model is it?"). */
export interface Design {
  slug: string
  name: string
}

// ---------- the live Samwab camera (backend E54) ----------

/** What her computer shows about the session. */
export type CameraState = 'none' | 'waiting' | 'connected' | 'asleep' | 'ended' | 'expired'

export interface CameraCheckProgress {
  number: number
  status: 'waiting' | 'asked' | 'done' | 'missed'
}

/** Her computer while she shoots on her phone (S3.2, S4.1, S4.2). */
export interface CameraMonitor {
  state: CameraState
  code: string | null
  /** Such as iPhone. */
  device: string | null
  expires_at: string | null
  seconds_left: number
  photos_taken: number
  slots_done: number
  slots_total: number
  latest: { slot: string; name: string; url: string; stamp: string } | null
  checks: CameraCheckProgress[]
}

/** A new session: the monitor, the QR code's link and its token (shown once). */
export interface CameraStarted extends CameraMonitor {
  pair_url: string
  pair_token: string
}

/** A random check to take now, before any other photo. */
export interface CameraCheck {
  number: number
  prompt: string
  /** Her countdown (8). */
  seconds: number
  asked_at: string
}

/** Her phone's camera screen (S4 mobile). */
export interface PhoneSession {
  code: string
  expires_at: string
  seconds_left: number
  submission_id: string
  /** The code photo's slot, taken first in every session. */
  first_slot: string
  code_photo_taken: boolean
  photos_taken: number
  check: CameraCheck | null
  slots: Slot[]
}

export interface PairedPhone extends PhoneSession {
  /** Sent as X-Camera-Key from now on. */
  camera_key: string
}

/** The live camera: her computer starts and watches; her phone pairs and shoots. */
export interface CameraService {
  start(id: string): Promise<CameraStarted>
  monitor(id: string, signal?: AbortSignal): Promise<CameraMonitor>
  end(id: string): Promise<CameraMonitor>
  /** A new phone link for the open session (E54b): code, time and photos stay. */
  reconnect(id: string): Promise<CameraStarted>
  pair(token: string): Promise<PairedPhone>
  phone(key: string, signal?: AbortSignal): Promise<PhoneSession>
  shoot(key: string, slot: string, photo: File): Promise<Slot>
  check(key: string, photo: File): Promise<PhoneSession>
}

/** What the sell pages need, from the API or from the placeholder data. */
export interface SellService {
  /** E71: start the photo service (it sleeps when idle, ~75 s to wake). Never fails. */
  wake(): Promise<void>
  /** Her bags, newest first (the desk's "in progress" rows). */
  mine(signal?: AbortSignal): Promise<Submission[]>
  start(category: string, brand: string | null): Promise<Submission>
  get(id: string, signal?: AbortSignal): Promise<Submission>
  status(id: string, signal?: AbortSignal): Promise<SellStatus>
  change(id: string, change: DetailsChange): Promise<Submission>
  upload(id: string, slot: string, photo: File): Promise<Slot>
  check(id: string): Promise<Submission>
  /** S8: she confirms the suggested design or picks another. */
  identify(id: string, brand: string, productModel: string): Promise<SellStatus>
  /** S8 (E62): the model isn't in our list; she types its name and a specialist reviews it. */
  nameModel(id: string, brand: string, typedModel: string): Promise<SellStatus>
  /** The bag designs of one house, A to Z (S8, choose yourself). */
  designs(brand: string, signal?: AbortSignal): Promise<Design[]>
  payoutPreview(id: string, priceMinor: number, signal?: AbortSignal): Promise<PayoutPreview>
  agreementPoints(signal?: AbortSignal): Promise<AgreementPoint[]>
  /** Null while the owners haven't published a consignment agreement. */
  agreement(signal?: AbortSignal): Promise<Agreement | null>
  list(id: string, request: ListRequest): Promise<SellStatus>
  /** S12: how she wants it authenticated (E55). */
  authenticate(id: string, route: AuthenticationRoute): Promise<SellStatus>
  /** S15 "Authenticate now" (E64): send her live bag to LegitApp. */
  authenticateNow(id: string): Promise<SellStatus>
}

// ---------- S13: where she is paid, and her card for the failed-sale fee (E58) ----------

/** `action_needed`: Stripe asks her for more; `checking`: Stripe is checking what she sent. */
export type PayoutAccountState = 'not_set_up' | 'checking' | 'action_needed' | 'set_up'

export interface PayoutSetup {
  payout_account: {
    state: PayoutAccountState
    /** She has opened Stripe's form before ("Continue on Stripe"). */
    started: boolean
    bank_name: string
    bank_last4: string
    currency: string
  }
  card: { state: 'not_set_up' | 'saved'; brand: string; last4: string }
  /** Both rows are done. */
  ready_to_list: boolean
  /** The server refuses to list until `ready_to_list` (409 `payouts_not_set_up`). */
  required_to_list: boolean
}

/** Her payout setup belongs to her, not to one bag (S13 and seller sign-up step 2). */
export interface PayoutService {
  get(signal?: AbortSignal): Promise<PayoutSetup>
  /** Stripe's one-time form for her bank details; she comes back to `returnTo`. */
  accountLink(returnTo: string): Promise<string>
  /** The SetupIntent secret her card is confirmed with, in the browser. */
  startCard(): Promise<string>
  cardDone(setupIntentId: string): Promise<PayoutSetup>
  /** `stripe`: the card goes into Stripe's form; `placeholder`: a test card, no Stripe. */
  readonly cards: 'stripe' | 'placeholder'
}

const PAYOUTS = '/api/v1/sell/payouts/'

// ---------- S1.3: confirm it's her, with Stripe Identity (E59) ----------

export interface IdentityCheck {
  /** `try_again`: Stripe refused; `problem` says what to do differently. */
  state: 'not_started' | 'processing' | 'verified' | 'try_again'
  problem: string
  /** The server refuses to list until `verified` (409 `identity_not_verified`). */
  required_to_list: boolean
}

export interface IdentityService {
  get(signal?: AbortSignal): Promise<IdentityCheck>
  /** Stripe's page for her ID and a selfie (works once); she comes back to `returnTo`. */
  start(returnTo: string): Promise<string>
}

const IDENTITY = '/api/v1/sell/identity/'

export const apiIdentity: IdentityService = {
  get: (signal) => apiRequest<IdentityCheck>(IDENTITY, signal ? { signal } : {}),
  start: async (returnTo) =>
    (
      await apiRequest<{ url: string }>(`${IDENTITY}start/`, {
        method: 'POST',
        body: { return_to: returnTo },
      })
    ).url,
}

export const apiPayouts: PayoutService = {
  cards: 'stripe',
  get: (signal) => apiRequest<PayoutSetup>(PAYOUTS, signal ? { signal } : {}),
  accountLink: async (returnTo) =>
    (
      await apiRequest<{ url: string }>(`${PAYOUTS}account-link/`, {
        method: 'POST',
        body: { return_to: returnTo },
      })
    ).url,
  startCard: async () =>
    (await apiRequest<{ client_secret: string }>(`${PAYOUTS}card/`, { method: 'POST' }))
      .client_secret,
  cardDone: (setupIntentId) =>
    apiRequest<PayoutSetup>(`${PAYOUTS}card/done/`, {
      method: 'POST',
      body: { setup_intent_id: setupIntentId },
    }),
}

const base = (id: string) => `/api/v1/sell/submissions/${encodeURIComponent(id)}/`

export const apiSell: SellService = {
  wake: async () => {
    try {
      await apiRequest<void>('/api/v1/sell/wake/', { method: 'POST' })
    } catch {
      // Only a head start: the check works without it, just a minute slower.
    }
  },
  mine: async (signal) =>
    (await fetchUpTo<Submission>('/api/v1/sell/submissions/', {}, 100, signal)).items,
  start: (category, brand) =>
    apiRequest<Submission>('/api/v1/sell/submissions/', {
      method: 'POST',
      body: { category, claimed_brand: brand },
      idempotencyKey: crypto.randomUUID(),
    }),
  get: (id, signal) => apiRequest<Submission>(base(id), signal ? { signal } : {}),
  status: (id, signal) => apiRequest<SellStatus>(`${base(id)}status/`, signal ? { signal } : {}),
  change: (id, change) => apiRequest<Submission>(base(id), { method: 'PATCH', body: change }),
  upload: (id, slot, photo) => {
    const form = new FormData()
    form.set('slot', slot)
    form.set('photo', photo)
    return apiRequest<Slot>(`${base(id)}photos/`, { method: 'POST', body: form })
  },
  check: (id) => apiRequest<Submission>(`${base(id)}check/`, { method: 'POST' }),
  identify: (id, brand, productModel) =>
    apiRequest<SellStatus>(`${base(id)}identification/`, {
      method: 'POST',
      body: { brand, product_model: productModel },
    }),
  nameModel: (id, brand, typedModel) =>
    apiRequest<SellStatus>(`${base(id)}identification/`, {
      method: 'POST',
      body: { brand, typed_model: typedModel },
    }),
  designs: async (brand, signal) =>
    (
      await fetchUpTo<Design>('/api/v1/product-models/', { brand, category: 'bags' }, 1_000, signal)
    ).items
      .map(({ slug, name }) => ({ slug, name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  payoutPreview: (id, priceMinor, signal) =>
    apiRequest<PayoutPreview>(`${base(id)}payout-preview/`, {
      query: { price_minor: String(priceMinor) },
      ...(signal ? { signal } : {}),
    }),
  agreementPoints: (signal) =>
    apiRequest<AgreementPoint[]>('/api/v1/sell/agreement-points/', signal ? { signal } : {}),
  agreement: async (signal) => {
    try {
      const found = await apiRequest<Agreement>(
        '/api/v1/legal-documents/consignment_agreement/',
        signal ? { signal } : {},
      )
      return { version: found.version, title: found.title }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },
  list: (id, request) =>
    apiRequest<SellStatus>(`${base(id)}list/`, {
      method: 'POST',
      body: request,
      idempotencyKey: crypto.randomUUID(),
    }),
  authenticate: (id, route) =>
    apiRequest<SellStatus>(`${base(id)}authentication/`, { method: 'POST', body: { route } }),
  authenticateNow: (id) =>
    apiRequest<SellStatus>(`${base(id)}authenticate-now/`, { method: 'POST' }),
}

// ---------- the live camera's calls ----------

const PHONE = '/api/v1/sell/camera/'
const keyed = (key: string) => ({ 'X-Camera-Key': key })

export const apiCamera: CameraService = {
  start: (id) => apiRequest<CameraStarted>(`${base(id)}camera/`, { method: 'POST' }),
  monitor: (id, signal) =>
    apiRequest<CameraMonitor>(`${base(id)}camera/`, signal ? { signal } : {}),
  end: (id) => apiRequest<CameraMonitor>(`${base(id)}camera/end/`, { method: 'POST' }),
  reconnect: (id) => apiRequest<CameraStarted>(`${base(id)}camera/reconnect/`, { method: 'POST' }),
  pair: (token) => apiRequest<PairedPhone>(`${PHONE}pair/`, { method: 'POST', body: { token } }),
  phone: (key, signal) =>
    apiRequest<PhoneSession>(PHONE, { headers: keyed(key), ...(signal ? { signal } : {}) }),
  shoot: (key, slot, photo) => {
    const form = new FormData()
    form.set('slot', slot)
    form.set('photo', photo)
    return apiRequest<Slot>(`${PHONE}photos/`, { method: 'POST', body: form, headers: keyed(key) })
  },
  check: (key, photo) => {
    const form = new FormData()
    form.set('photo', photo)
    return apiRequest<PhoneSession>(`${PHONE}checks/`, {
      method: 'POST',
      body: form,
      headers: keyed(key),
    })
  },
}
