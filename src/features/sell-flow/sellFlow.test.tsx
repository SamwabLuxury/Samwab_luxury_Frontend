import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderAt } from '@/test/renderApp'
import { placeholderCamera, resetPlaceholderSell } from './api/placeholderSell'

/** Opens `path` signed in as the placeholder member (she sells already). */
async function openSignedIn(path: string) {
  const router = renderAt('/sign-in')
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
  await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
  void router.navigate(path)
  return router
}

function photo(name = 'IMG_4471.jpg') {
  return new File(['x'.repeat(2048)], name, { type: 'image/jpeg' })
}

/** From S2 to the photo guide of a new draft. */
async function startADraft() {
  const router = await openSignedIn('/sell/new')
  await userEvent.click(await screen.findByRole('button', { name: 'Continue to photos' }))
  await screen.findByRole('heading', { level: 1, name: 'Eleven photos, in daylight.' })
  return router
}

/** The draft's id, from the address she's on. */
function draftId(router: { state: { location: { pathname: string } } }) {
  return router.state.location.pathname.split('/')[3]!
}

/** Photos taken with the (placeholder) live camera, as her phone would. */
async function liveShots(id: string, ...shots: [string, File][]) {
  const started = await placeholderCamera.start(id)
  const phone = await placeholderCamera.pair(started.pair_token)
  for (const [slot, file] of shots) {
    await placeholderCamera.shoot(phone.camera_key, slot, file)
    // Answer a random check when one comes, as she would.
    if ((await placeholderCamera.phone(phone.camera_key)).check) {
      await placeholderCamera.check(phone.camera_key, new File(['y'.repeat(2048)], 'check.jpg'))
    }
  }
}

beforeEach(() => resetPlaceholderSell(0))

describe('S2 · What are you selling?', () => {
  it('offers bags, with watches and jewellery coming soon, and an optional brand', async () => {
    await openSignedIn('/sell/new')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'What are you selling?' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Bags/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: /Watches/ })).toBeDisabled()
    expect(screen.getByRole('radio', { name: /Jewellery/ })).toBeDisabled()
    expect(screen.getByLabelText(/Brand \(optional\)/)).toBeInTheDocument()
    // US only (D90): no country to choose, and Nigeria is never mentioned.
    expect(screen.queryByText(/Nigeria/)).not.toBeInTheDocument()
    expect(screen.getAllByText('I · Your bag').length).toBeGreaterThan(0)
  })
})

describe('S3 · the photo guide', () => {
  it('lists the eleven photos, nine needed and two optional, with the tips', async () => {
    await startADraft()

    expect(screen.getByText(/Nine are needed; two are optional/)).toBeInTheDocument()
    expect(screen.getByText('Daylight')).toBeInTheDocument()
    for (const name of [
      '01 · Front',
      '07 · Date code',
      '09 · Stitching',
      '11 · What came with it',
    ]) {
      expect(screen.getByText(name)).toBeInTheDocument()
    }
    expect(
      screen.getByText('Optional · Shows wear honestly, so buyers ask less.'),
    ).toBeInTheDocument()
  })
})

describe('S4 and S5 · one photo', () => {
  it('opens the Samwab camera from the guide (no uploads)', async () => {
    await startADraft()

    expect(screen.getByText('Live camera only')).toBeInTheDocument()
    expect(screen.getByText('Your session code')).toBeInTheDocument()
    expect(screen.getByText('Random checks')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Pair my phone' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your phone is the camera.' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Waiting for your phone · 0 of 11 photos')).toBeInTheDocument()
  })

  it('says a live photo looks good, with its stamp, then moves to the back', async () => {
    const router = await startADraft()
    await liveShots(draftId(router), ['front', photo()])
    void router.navigate(`${router.state.location.pathname}/front`)

    expect(await screen.findByText('Looks good')).toBeInTheDocument()
    expect(screen.getByText(/^7K4R · \d+ [A-Z]{3} \d\d:\d\d · SAMWAB CAMERA$/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Back.' })).toBeInTheDocument()
  })

  it('shows "Checking the photo…" while it is checked', async () => {
    resetPlaceholderSell(60_000)
    const router = await startADraft()
    await liveShots(draftId(router), ['front', photo()])
    void router.navigate(`${router.state.location.pathname}/front`)

    expect(await screen.findByText('Checking the photo…')).toBeInTheDocument()
  })

  it('asks for a retake in words, never a score, with the camera', async () => {
    const router = await startADraft()
    await liveShots(draftId(router), ['front', photo('front-blurry.jpg')])
    void router.navigate(`${router.state.location.pathname}/front`)

    expect(
      await screen.findByText('Your front is blurry. Hold still and tap to focus.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('We keep your other photos. Only this one needs another try.'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Retake with the camera' }))
    // Her phone is still the camera: the monitor, not a new code.
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Shooting on your phone.' }),
    ).toBeInTheDocument()
  })

  it('has no way to upload a photo', async () => {
    const router = await startADraft()
    void router.navigate(`${router.state.location.pathname}/hardware`)
    await screen.findByRole('heading', { level: 1, name: 'Hardware.' })

    expect(screen.getByText(/there’s no upload/)).toBeInTheDocument()
    expect(screen.getByText(/The clasp, lock or turn-lock/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open the camera' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Choose a photo')).not.toBeInTheDocument()
    expect(document.querySelector('input[type="file"]')).toBeNull()
  })
})

describe('S6 · the photo checklist', () => {
  it('never holds her up for an optional photo that needs another try (F20e)', async () => {
    const router = await startADraft()
    const needed = ['front', 'back', 'side', 'base', 'inside', 'brand_stamp', 'date_code']
    await liveShots(
      draftId(router),
      ...needed.map((slot, index): [string, File] => [slot, photo(`${slot}-${index}.jpg`)]),
      ['hardware', photo('hardware.jpg')],
      ['stitching', photo('stitching.jpg')],
      ['what_came_with_it', photo('set-dark.jpg')],
    )
    void router.navigate(`${router.state.location.pathname}/what_came_with_it`)
    expect(await screen.findByText(/This isn’t quite|too dark/)).toBeInTheDocument()
    void router.navigate(router.state.location.pathname.replace(/\/what_came_with_it$/, ''))
    await screen.findByRole('heading', { level: 1, name: 'Your photos.' })

    expect(
      await screen.findByText('Optional · find more light or leave it out'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Before we can check your bag' }),
    ).not.toBeInTheDocument()
    // Ready: Continue is a link to the details, not a greyed-out button.
    expect(await screen.findByRole('link', { name: 'Continue to details' })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/details$/),
    )
  })

  it('counts what is done and names what is still needed', async () => {
    const router = await startADraft()
    await liveShots(draftId(router), ['front', photo()], ['back', photo('back-dark.jpg')])
    void router.navigate(`${router.state.location.pathname}/back`)
    await screen.findByText(/Your back is too dark/)

    void router.navigate(router.state.location.pathname.replace(/\/back$/, ''))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your photos.' }),
    ).toBeInTheDocument()
    expect(screen.getByText('1 of 9 needed · 0 of 2 optional')).toBeInTheDocument()
    expect(screen.getByText('Retake · find more light')).toBeInTheDocument()
    // F20d: what holds her up, why, and the way to fix it.
    const before = screen.getByRole('region', { name: 'Before we can check your bag' })
    expect(before).toHaveTextContent(
      'Photo 02 · Back: Your back is too dark. Move nearer a window, without flash.',
    )
    // F20e: straight to the camera, on the photo to redo.
    expect(within(before).getByRole('link', { name: 'Retake photo 02' })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/camera\?slot=back$/),
    )
    expect(
      screen.getByText(
        'Eight photos still needed: side, base, inside, brand stamp, date code, hardware, stitching, and a retake of the back.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open the Samwab camera' })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/camera$/),
    )
    expect(screen.getByRole('button', { name: 'Continue to details' })).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Save and finish later' })).toHaveAttribute(
      'href',
      '/sell',
    )
  })

  it('lets her say there’s no date code, and stops needing that photo', async () => {
    const router = await startADraft()
    void router.navigate(`${router.state.location.pathname}/date_code`)
    await screen.findByRole('heading', { level: 1, name: 'Date code.' })

    await userEvent.click(screen.getByRole('button', { name: 'Tell us there isn’t one' }))

    await waitFor(() => expect(router.state.location.pathname).toMatch(/\/photos\/hardware$/))
    void router.navigate(router.state.location.pathname.replace(/\/hardware$/, ''))
    expect(await screen.findByText('0 of 8 needed · 0 of 2 optional')).toBeInTheDocument()
    expect(screen.getByText('Not on this bag')).toBeInTheDocument()
  })
})
