/**
 * How selling works, in one place for the public "Sell with us" page (Figma S1) and the members'
 * "Become a seller" intro, so the two never tell different stories. Words: Figma 14 · Sell ·
 * Phase 2, S1 "How selling works".
 */
export const SELLING_STEPS = [
  {
    title: 'Photograph it',
    body: '11 photos in daylight, about 15 minutes. Your phone is all you need.',
  },
  {
    title: 'We check it',
    body: 'Our team checks the photos, usually within minutes. You can leave and come back.',
  },
  {
    title: 'Set your price',
    body: 'We suggest a range from recent sales. You choose. Our fee is 25% when it sells.',
  },
  {
    title: 'List it, ship it when it sells',
    body: 'Ship within 3 working days of the sale, with any courier. You’re paid after the buyer’s return window.',
  },
] as const

/** The fee, as the seller terms put it. */
export const SELLING_FEE_NOTE =
  'Our fee is 25% of the sale price; you see what you’d receive before you list. A 5% fee applies only if a sale fails through your fault.'
