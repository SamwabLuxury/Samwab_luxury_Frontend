import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderAt } from '@/test/renderApp'
import { resetPlaceholderSell } from './api/placeholderSell'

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

async function sendPhoto(file: File) {
  await userEvent.upload(screen.getByLabelText('Choose a photo'), file)
  await userEvent.click(screen.getByRole('button', { name: 'Use this photo' }))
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
  it('takes the front, checks it and says it looks good, then moves to the back', async () => {
    await startADraft()
    await userEvent.click(screen.getByRole('link', { name: 'Take the photos' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Front.' })).toBeInTheDocument()
    expect(screen.getByText('II · Photos · 1 of 11')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Use this photo' })).toBeDisabled()

    await sendPhoto(photo())

    expect(await screen.findByText('Looks good')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Back.' })).toBeInTheDocument()
  })

  it('shows "Checking the photo…" while it is checked', async () => {
    resetPlaceholderSell(60_000)
    await startADraft()
    await userEvent.click(screen.getByRole('link', { name: 'Take the photos' }))
    await screen.findByRole('heading', { level: 1, name: 'Front.' })

    await sendPhoto(photo())

    expect(await screen.findByText('Checking the photo…')).toBeInTheDocument()
  })

  it('asks for a retake in words, never a score', async () => {
    await startADraft()
    await userEvent.click(screen.getByRole('link', { name: 'Take the photos' }))
    await screen.findByRole('heading', { level: 1, name: 'Front.' })

    await sendPhoto(photo('front-blurry.jpg'))

    expect(
      await screen.findByText('Your front is blurry. Hold still and tap to focus.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('We keep your other photos. Only this one needs another try.'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Retake' }))
    expect(screen.getByText(/Drop a photo here/)).toBeInTheDocument()
  })

  it('refuses a file that isn’t a photo', async () => {
    await startADraft()
    await userEvent.click(screen.getByRole('link', { name: 'Take the photos' }))
    await screen.findByRole('heading', { level: 1, name: 'Front.' })

    await userEvent.upload(
      screen.getByLabelText('Choose a photo'),
      new File(['%PDF'], 'receipt.pdf', { type: 'application/pdf' }),
      { applyAccept: false },
    )

    expect(await screen.findByText(/That isn’t a photo/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Use this photo' })).toBeDisabled()
  })
})

describe('S6 · the photo checklist', () => {
  it('counts what is done and names what is still needed', async () => {
    const router = await startADraft()
    await userEvent.click(screen.getByRole('link', { name: 'Take the photos' }))
    await screen.findByRole('heading', { level: 1, name: 'Front.' })
    await sendPhoto(photo())
    await screen.findByText('Looks good')
    await userEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    await screen.findByRole('heading', { level: 1, name: 'Back.' })
    await sendPhoto(photo('back-dark.jpg'))
    await screen.findByText(/Your back is too dark/)

    void router.navigate(router.state.location.pathname.replace(/\/back$/, ''))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your photos.' }),
    ).toBeInTheDocument()
    expect(screen.getByText('1 of 9 needed · 0 of 2 optional')).toBeInTheDocument()
    expect(screen.getByText('Retake · too dark')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Eight photos still needed: side, base, inside, brand stamp, date code, hardware, stitching, and a retake of the back.',
      ),
    ).toBeInTheDocument()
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
