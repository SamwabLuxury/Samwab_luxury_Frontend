import { describe, expect, it } from 'vitest'
import { RETAKE_SHORT, retakeSentence } from './shots'

describe('retake words (F20e: say what to do, for this photo)', () => {
  it('says what each photo needs when it isn’t quite the shot', () => {
    expect(retakeSentence('wrong_angle', 'What came with it', null, 'what_came_with_it')).toBe(
      'This isn’t quite the what came with it shot. Lay out everything that came with the bag (dust bag, box, cards, strap) and take it from above.',
    )
    expect(retakeSentence('wrong_angle', 'Stitching', null, 'stitching')).toBe(
      'This isn’t quite the stitching shot. Show one seam close up, so the stitches are clear.',
    )
    // "What came with it" may have no bag in it at all.
    expect(retakeSentence('not_a_bag', 'What came with it', null, 'what_came_with_it')).toMatch(
      /^This isn’t quite the what came with it shot\. Lay out everything/,
    )
    // A photo with no words of its own still gets a plain instruction, never "straight on".
    expect(retakeSentence('wrong_angle', 'Strap', null, 'strap')).toBe(
      'This isn’t quite the strap shot. Follow the sample for this photo.',
    )
    expect(RETAKE_SHORT.wrong_angle).toBe('follow the sample')
  })

  it('words the code reasons (E54c)', () => {
    expect(retakeSentence('code_not_visible', 'Front', null, 'front')).toBe(
      'We can’t see your session code. Put the paper with the code next to the bag, in the picture, and take it again.',
    )
    expect(retakeSentence('code_wrong', 'Front', null, 'front')).toMatch(
      /isn’t this session’s code/,
    )
    expect(RETAKE_SHORT.code_not_visible).toBe('show your code')
  })

  it('keeps the other reasons as they were', () => {
    expect(retakeSentence('too_dark', 'Back', null, 'back')).toBe(
      'Your back is too dark. Move nearer a window, without flash.',
    )
    expect(retakeSentence('something_new', 'Back', 'From the API.', 'back')).toBe('From the API.')
  })
})
