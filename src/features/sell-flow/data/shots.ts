/**
 * The bags photo checklist, as the backend sets it (E49, catalog.0008) and the Figma words it
 * (S3). The API sends the slots it holds; this is for the placeholder data and the tips.
 */
export const BAG_SHOTS = [
  { code: 'front', name: 'Front', instructions: 'Whole bag, straight on.', required: true },
  { code: 'back', name: 'Back', instructions: 'Whole bag, straight on.', required: true },
  {
    code: 'side',
    name: 'Side',
    instructions: 'One end, the full height, straight on.',
    required: true,
  },
  { code: 'base', name: 'Base', instructions: 'Flat on the table, from above.', required: true },
  { code: 'inside', name: 'Inside', instructions: 'Open, lining and pockets.', required: true },
  {
    code: 'brand_stamp',
    name: 'Brand stamp',
    instructions: 'Close, so every letter reads.',
    required: true,
  },
  {
    code: 'date_code',
    name: 'Date code',
    instructions: 'Inside, in focus; or tell us there isn’t one.',
    required: true,
  },
  { code: 'hardware', name: 'Hardware', instructions: 'Clasp or lock, close.', required: true },
  { code: 'stitching', name: 'Stitching', instructions: 'One seam, close.', required: true },
  {
    code: 'corners_wear',
    name: 'Corners and wear',
    instructions: 'Each corner and any wear, close.',
    required: false,
    benefit: 'Shows wear honestly, so buyers ask less.',
  },
  {
    code: 'what_came_with_it',
    name: 'What came with it',
    instructions: 'Dust bag, box, card: everything together.',
    required: false,
    benefit: 'A full set sells for more.',
  },
] as const

/** The four tips above the guide (S3). */
export const PHOTO_TIPS = [
  { title: 'Daylight', body: 'Near a window, no flash' },
  { title: 'Plain background', body: 'A white sheet or wall' },
  { title: 'Whole bag in frame', body: 'Leave a little space around it' },
  { title: 'No filters', body: 'Straight from the camera' },
] as const

/**
 * The Figma's retake sentences (S5), by the API's reason code. `{slot}` is the slot's name in
 * lower case. Never a score. Codes the Figma doesn't word use the API's own message.
 */
export const RETAKE_SENTENCES: Record<string, string> = {
  too_blurry: 'Your {slot} is blurry. Hold still and tap to focus.',
  too_dark: 'Your {slot} is too dark. Move nearer a window, without flash.',
  too_bright: 'Your {slot} is too bright. Step out of direct sun.',
  glare: 'There’s glare on your {slot}. Tilt the bag slightly away from the light.',
  // F20e: to the photo service this means "doesn't show what this shot needs", not "tilted":
  // the words for each photo are in WRONG_SHOT; this is for a photo with none.
  wrong_angle: 'This isn’t quite the {slot} shot. Follow the sample for this photo.',
  too_small: 'The bag is too small in your {slot}. Move closer so it fills the outline.',
  not_a_bag: 'We can’t see a bag in this photo. Try your {slot} again.',
  reused_photo: 'This photo appears elsewhere online. Please take your own photo of the bag.',
  // E54c: the session code on paper in the first live photo.
  code_not_visible:
    'We can’t see your session code. Put the paper with the code next to the bag, in the picture, and take it again.',
  code_wrong:
    'The code on your paper isn’t this session’s code. Write the code on your camera screen, then take it again.',
}

/**
 * What each photo needs, for "this isn't quite the shot" (`wrong_angle`, and `not_a_bag` on
 * "What came with it", which may have no bag in it). The live test of 18 Dec: "shoot it
 * straight on" told her to fix the wrong thing, again and again.
 */
export const WRONG_SHOT: Record<string, string> = {
  front: 'Show the whole front of the bag, like the sample.',
  back: 'Show the whole back of the bag, like the sample.',
  side: 'Show one end of the bag, top to bottom, like the sample.',
  base: 'Show the bottom of the bag, flat on the table, from above.',
  inside: 'Open the bag and show the lining and pockets.',
  brand_stamp: 'Show the brand stamp close up, so every letter reads.',
  date_code: 'Show the date code close up, in focus.',
  hardware: 'Show the clasp or lock close up.',
  stitching: 'Show one seam close up, so the stitches are clear.',
  corners_wear: 'Show the corners and any wear, close up.',
  what_came_with_it:
    'Lay out everything that came with the bag (dust bag, box, cards, strap) and take it from above.',
}

/**
 * Short words for a retake in the checklist (S6): what to do, not only what was wrong
 * ("Retake · shoot it straight on"). F20d: "Retake · at an angle" left the first tester
 * asking what it meant.
 */
export const RETAKE_SHORT: Record<string, string> = {
  too_blurry: 'hold still',
  too_dark: 'find more light',
  too_bright: 'out of direct sun',
  glare: 'tilt away from the light',
  wrong_angle: 'follow the sample',
  too_small: 'move closer',
  not_a_bag: 'show the bag',
  reused_photo: 'take your own photo',
  code_not_visible: 'show your code',
  code_wrong: 'use this session’s code',
}

/**
 * What she reads for a retake: for "not the right shot", what this photo needs; else the
 * Figma's sentence, else the API's, else a plain one.
 */
export function retakeSentence(
  reason: string | null,
  slotName: string,
  apiMessage: string | null,
  slotCode?: string,
) {
  const needs = slotCode ? WRONG_SHOT[slotCode] : undefined
  if (
    needs &&
    (reason === 'wrong_angle' || (reason === 'not_a_bag' && slotCode === 'what_came_with_it'))
  ) {
    return `This isn’t quite the ${slotName.toLowerCase()} shot. ${needs}`
  }
  const figma = reason ? RETAKE_SENTENCES[reason] : undefined
  if (figma) return figma.replace('{slot}', slotName.toLowerCase())
  return apiMessage ?? `Your ${slotName.toLowerCase()} needs another try.`
}

/**
 * Help for the close-ups, in words (the camera's Help, and the guide). The first live test
 * (14 Dec) stalled on the date code, stitching and hardware: the sample drawings didn't show
 * what to photograph. Until there are real sample photos, these say it.
 */
export const CLOSE_UP_TIPS: Record<string, string> = {
  brand_stamp:
    'The brand name stamped on the leather, inside or on the front. Close enough that every ' +
    'letter reads, with no glare.',
  date_code:
    'Usually inside: a small leather tab, a sticker or a stamp in the lining, often in a ' +
    'pocket. Hold the phone close and turn the bag so the light falls across it. If there ' +
    'isn’t one, say so on your computer.',
  hardware:
    'The clasp, lock or turn-lock, filling the frame and in focus. Tilt the bag slightly away ' +
    'from the window so the metal doesn’t shine.',
  stitching:
    'One straight seam, such as along a handle or the edge of the flap. About ten stitches, ' +
    'filling the frame and in focus.',
}
