/**
 * How selling works, in one place for the public "Sell with us" page (F15) and the members'
 * "Become a seller" intro (F17), so the two never tell different stories. The words follow the
 * sell flow as built (E38–E44) and the terms a seller signs (backend `AGREEMENT_POINTS`).
 */
export const SELLING_STEPS = [
  {
    title: 'Photograph it at home',
    body: 'A short guide shows each angle we need, from the hardware to the date code.',
  },
  {
    title: 'We check it and suggest a price',
    body: 'Our team reviews your photos, usually within an hour, and suggests a price range from recent sales.',
  },
  {
    title: 'You list it at your price',
    body: 'You choose the asking price, and a lowest price buyers never see. It is listed as checked by Samwab.',
  },
  {
    title: 'It sells, and you’re paid',
    body: 'Buyers make offers; you see what you’d receive before you accept. You ship with an independent courier and are paid once the buyer’s return window ends.',
  },
] as const

/** The fee, as the seller terms put it. */
export const SELLING_FEE_NOTE =
  'Our fee comes out of the sale price; you see what you’d receive before you list. A 5% fee applies only if a sale fails through your fault.'
