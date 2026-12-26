/** Every route path in the app. Link with these constants, never with string literals. */
export const routes = {
  home: '/',
  shop: '/shop',
  piece: '/piece/:pieceId',
  sell: '/sell',
  vault: '/vault',
  verify: '/verify',
  journal: '/journal',
  journalArticle: '/journal/:slug',
  terms: '/terms',
  /** One legal text in force (terms_of_service, privacy_policy, returns_policy…). */
  legalDocument: '/terms/:kind',
  joinList: '/list',
  /** Where the mailing list's emailed links lead; the page sends the token to the API. */
  mailingListConfirm: '/mailing-list/confirm/:token',
  mailingListUnsubscribe: '/mailing-list/unsubscribe/:token',
  status: '/status',
  becomeSeller: '/become-seller',
  /** Selling explained, for everyone; /sell sends signed-out visitors here (F15). */
  sellWithUs: '/sell-with-us',
  /** Selling a bag (Figma 14 · Sell · Phase 2): S2, then the draft's own pages. */
  sellNew: '/sell/new',
  sellBagPhotos: '/sell/bags/:submissionId/photos',
  sellBagShot: '/sell/bags/:submissionId/photos/:slot',
  /** Her computer: the QR code, then the monitor while her phone shoots (backend E54). */
  sellBagCamera: '/sell/bags/:submissionId/camera',
  /** Her phone: the Samwab camera, opened from the QR code (no sign-in, no desk frame). */
  sellCamera: '/sell/camera/:token',
  /** Opens a bag where she left it (the desk links here). */
  sellBag: '/sell/bags/:submissionId',
  sellBagDetails: '/sell/bags/:submissionId/details',
  sellBagModel: '/sell/bags/:submissionId/model',
  sellBagCheck: '/sell/bags/:submissionId/check',
  sellBagHow: '/sell/bags/:submissionId/how',
  sellBagPrice: '/sell/bags/:submissionId/price',
  sellBagAuthenticate: '/sell/bags/:submissionId/authenticate',
  sellBagPayouts: '/sell/bags/:submissionId/payouts',
  sellBagAgreement: '/sell/bags/:submissionId/agreement',
  sellBagListed: '/sell/bags/:submissionId/listed',
  /** S16 "Ship it" (F40, E75): a sold bag she sends to the buyer herself. */
  sellSale: '/sell/sales/:orderId',
  becomeBidder: '/become-bidder',
  bidRoom: '/bid',
  signIn: '/sign-in',
  bag: '/bag',
  checkout: '/checkout',
  order: '/orders/:orderId',
  receipt: '/orders/:orderId/receipt',
  /** Ask for a return, within 12 hours of delivery. */
  orderReturn: '/orders/:orderId/return',
  /** Book her own courier, then see the hand-over (Figma 08b). */
  orderCourier: '/orders/:orderId/courier',
  myVault: '/my-vault',
  /** Every offer she's in, as buyer and seller (F35). */
  messages: '/messages',
  /** One offer conversation (F33); the offer emails link here (E44). */
  conversation: '/messages/:conversationId',
  /** Figma 06/07: her profile, editing it, and sign-in and security (with ?step=…). */
  profile: '/my-vault/profile',
  profileEdit: '/my-vault/profile/edit',
  profileSecurity: '/my-vault/profile/security',
  myVaultPiece: '/my-vault/:pieceId',
  myVaultVerify: '/my-vault/:pieceId/verify',
  myVaultReturn: '/my-vault/:pieceId/return',
  custodyRecord: '/verify/:pieceId',
  track: '/track',
  trust: '/trust/:topic',
  account: '/account',
  settings: '/settings',
  /** Development only: previews of every email and WhatsApp message. */
  devNotifications: '/dev/notifications',
  /** Opens the concierge drawer over the current page. */
  concierge: '?concierge=open',
  /** Opens "Join Samwab" over the current page. */
  join: '?account=join',
} as const

export type AppRoute = (typeof routes)[keyof typeof routes]

/** Builders for routes with parameters, so ids are always encoded the same way. */
/**
 * Her price in the address, in cents, from S11 to S14. "Let buyers make offers" (E62) is on
 * unless the address says `offers=no`, so older links keep offers on.
 */
function priceQuery(ask: number, floor: number | null, offers: boolean) {
  const query = new URLSearchParams({ ask: String(ask) })
  if (floor !== null) query.set('floor', String(floor))
  if (!offers) query.set('offers', 'no')
  return query.toString()
}

export const paths = {
  piece: (pieceId: string) => `/piece/${encodeURIComponent(pieceId)}`,
  order: (orderId: string) => `/orders/${encodeURIComponent(orderId)}`,
  receipt: (orderId: string) => `/orders/${encodeURIComponent(orderId)}/receipt`,
  orderReturn: (orderId: string) => `/orders/${encodeURIComponent(orderId)}/return`,
  orderCourier: (orderId: string) => `/orders/${encodeURIComponent(orderId)}/courier`,
  myVaultPiece: (pieceId: string) => `/my-vault/${encodeURIComponent(pieceId)}`,
  myVaultVerify: (pieceId: string) => `/my-vault/${encodeURIComponent(pieceId)}/verify`,
  myVaultReturn: (pieceId: string) => `/my-vault/${encodeURIComponent(pieceId)}/return`,
  custodyRecord: (pieceId: string) => `/verify/${encodeURIComponent(pieceId)}`,
  journalArticle: (slug: string) => `/journal/${encodeURIComponent(slug)}`,
  legalDocument: (kind: string) => `/terms/${encodeURIComponent(kind)}`,
  trust: (topic: string) => `/trust/${encodeURIComponent(topic)}`,
  sellBagPhotos: (id: string) => `/sell/bags/${encodeURIComponent(id)}/photos`,
  sellBagShot: (id: string, slot: string) =>
    `/sell/bags/${encodeURIComponent(id)}/photos/${encodeURIComponent(slot)}`,
  sellBag: (id: string) => `/sell/bags/${encodeURIComponent(id)}`,
  conversation: (id: string) => `/messages/${encodeURIComponent(id)}`,
  /** `slot`: open the camera on that photo (F20e: a retake opened on the next photo instead). */
  sellBagCamera: (id: string, slot?: string) =>
    `/sell/bags/${encodeURIComponent(id)}/camera${slot ? `?slot=${encodeURIComponent(slot)}` : ''}`,
  sellCamera: (token: string, slot?: string) =>
    `/sell/camera/${encodeURIComponent(token)}${slot ? `?slot=${encodeURIComponent(slot)}` : ''}`,
  sellBagDetails: (id: string) => `/sell/bags/${encodeURIComponent(id)}/details`,
  sellBagModel: (id: string) => `/sell/bags/${encodeURIComponent(id)}/model`,
  sellBagCheck: (id: string) => `/sell/bags/${encodeURIComponent(id)}/check`,
  sellBagHow: (id: string) => `/sell/bags/${encodeURIComponent(id)}/how`,
  /** Her asking price (and lowest) travel in the address, in cents, from S11 to S15. */
  sellBagPrice: (id: string) => `/sell/bags/${encodeURIComponent(id)}/price`,
  /** S12 (E55, F21): how it's authenticated, between her price and the agreement. */
  sellBagAuthenticate: (id: string, ask?: number, floor?: number | null, offers = true) =>
    `/sell/bags/${encodeURIComponent(id)}/authenticate${
      ask ? `?${priceQuery(ask, floor ?? null, offers)}` : ''
    }`,
  /** S13 (E58, F24): her payout account and card, between S12 and the agreement. */
  sellBagPayouts: (id: string, ask: number, floor: number | null, offers = true) =>
    `/sell/bags/${encodeURIComponent(id)}/payouts?${priceQuery(ask, floor, offers)}`,
  sellBagAgreement: (id: string, ask: number, floor: number | null, offers = true) =>
    `/sell/bags/${encodeURIComponent(id)}/agreement?${priceQuery(ask, floor, offers)}`,
  sellSale: (orderId: string) => `/sell/sales/${encodeURIComponent(orderId)}`,
  sellBagListed: (id: string, ask?: number) =>
    `/sell/bags/${encodeURIComponent(id)}/listed${ask ? `?ask=${ask}` : ''}`,
  track: (orderId: string, email: string) =>
    `/track?${new URLSearchParams({ order: orderId, email }).toString()}`,
} as const
