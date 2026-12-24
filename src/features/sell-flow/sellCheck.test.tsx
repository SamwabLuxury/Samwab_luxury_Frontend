import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetPlaceholderSell, setPlaceholderDelay } from './api/placeholderSell'
import { checkedDraft, detailedDraft, openSignedIn, photographedDraft } from './sellTestkit'

beforeEach(() => resetPlaceholderSell(0))

const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })

describe('S7 · About the bag', () => {
  it('names what to fix before she carries on', async () => {
    const id = await photographedDraft()
    await openSignedIn(`/sell/bags/${id}/details`)
    await heading('About the bag.')
    expect(screen.getAllByText('III · Details').length).toBeGreaterThan(0)

    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(
      await screen.findByText(
        'Three things to fix before you carry on: the year, the date code and the condition.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Add the year, or your best guess.')).toBeInTheDocument()
    expect(
      screen.getByText('Add the code as it appears, or tick “None found”.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Choose the one closest to how it looks today.')).toBeInTheDocument()
    expect(screen.getByLabelText('Year')).toHaveAttribute('aria-invalid', 'true')
  })

  it('saves her details, asks for the check and shows the suggested bag', async () => {
    const id = await photographedDraft()
    const router = await openSignedIn(`/sell/bags/${id}/details`)
    await heading('About the bag.')

    await userEvent.selectOptions(screen.getByLabelText('Size'), 'Medium')
    await userEvent.selectOptions(screen.getByLabelText('Material'), 'Lambskin')
    await userEvent.type(screen.getByLabelText('Year'), '2019')
    await userEvent.type(screen.getByLabelText('Date code or serial'), '27354881')
    await userEvent.selectOptions(screen.getByLabelText('Condition'), 'excellent')
    expect(
      screen.getByText('Light signs of use, nothing a buyer would call damage.'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Dust bag' }))
    // E62: an extra strap is something a bag can come with (S7, Figma).
    await userEvent.click(screen.getByRole('checkbox', { name: 'Extra strap' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await heading('Is this your bag?')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/model`)
    const { placeholderSell } = await import('./api/placeholderSell')
    expect((await placeholderSell.get(id)).completeness).toEqual(['dust_bag', 'extra_strap'])
    expect(screen.getByText('Chanel Top Handle Flap Bag')).toBeInTheDocument()
    expect(screen.getByText('Medium · Lambskin')).toBeInTheDocument()
  })
})

describe('S8 · Is this your bag?', () => {
  async function atTheSuggestion(candidates: 0 | 1 | 3) {
    const { placeholderScenario, placeholderSell } = await import('./api/placeholderSell')
    placeholderScenario.candidates = candidates
    const id = await detailedDraft()
    await placeholderSell.check(id)
    const router = await openSignedIn(`/sell/bags/${id}/model`)
    return { id, router }
  }

  it('confirms the one suggestion and goes on to the result', async () => {
    const { id, router } = await atTheSuggestion(1)
    await heading('Is this your bag?')

    await userEvent.click(screen.getByRole('button', { name: 'Yes, that’s it' }))

    expect(await heading('Your bag passed our check.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/check`)
  })

  it('offers the close matches, and lets her pick one', async () => {
    await atTheSuggestion(3)
    await heading('It’s one of these.')
    const options = screen.getAllByRole('radio')
    expect(options).toHaveLength(3)
    expect(options[0]).toBeChecked()

    await userEvent.click(screen.getByRole('radio', { name: /Chanel Coco Handle/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))

    expect(await heading('Your bag passed our check.')).toBeInTheDocument()
    expect(screen.getByText('Chanel Coco Handle, Medium')).toBeInTheDocument()
  })

  it('lets her choose the model herself when nothing matched', async () => {
    await atTheSuggestion(0)
    await heading('Which model is it?')
    expect(
      screen.getByText('No match found. Our team still checks your photos either way.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()

    await waitFor(() =>
      expect(within(screen.getByLabelText('Model')).getAllByRole('option').length).toBeGreaterThan(
        1,
      ),
    )
    await userEvent.selectOptions(screen.getByLabelText('Model'), 'classic-flap')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await heading('Your bag passed our check.')).toBeInTheDocument()
  })

  it('lets her type the model when it isn’t in the list, and a specialist takes a look', async () => {
    const { id, router } = await atTheSuggestion(0)
    await heading('Which model is it?')
    const continueButton = screen.getByRole('button', { name: 'Continue' })
    const typed = screen.getByLabelText('Not in the list? Type the name')
    expect(typed).toHaveAttribute('placeholder', 'e.g. Trendy CC')

    await userEvent.type(typed, 'T')
    expect(continueButton).toBeDisabled()
    await userEvent.type(typed, 'rendy  CC ')
    expect(continueButton).toBeEnabled()
    expect(screen.getByText(/A specialist matches it to the right model/)).toBeInTheDocument()

    await userEvent.click(continueButton)

    expect(await heading('A specialist is taking a look.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/check`)
    expect(screen.getByText('Chanel Trendy CC, Medium')).toBeInTheDocument()
    const { placeholderSell } = await import('./api/placeholderSell')
    const status = await placeholderSell.status(id)
    expect(status.status).toBe('in_review')
    expect(status.identification?.typed_model).toBe('Trendy CC')
  })

  it('keeps the list and the typed name apart', async () => {
    await atTheSuggestion(0)
    await heading('Which model is it?')
    await waitFor(() =>
      expect(within(screen.getByLabelText('Model')).getAllByRole('option').length).toBeGreaterThan(
        1,
      ),
    )
    const typed = screen.getByLabelText('Not in the list? Type the name')
    await userEvent.type(typed, 'Trendy CC')
    await userEvent.selectOptions(screen.getByLabelText('Model'), 'classic-flap')
    expect(typed).toHaveValue('')
    await userEvent.type(typed, 'Trendy CC')
    expect(screen.getByLabelText('Model')).toHaveValue('')
  })

  it('fills in the house the photos point to, with no "No match found" (E71)', async () => {
    const { placeholderScenario } = await import('./api/placeholderSell')
    placeholderScenario.brandKnown = true
    await atTheSuggestion(0)
    await heading('Which model is it?')

    expect(screen.getByLabelText('Brand')).toHaveValue('chanel')
    expect(
      screen.getByText(
        'It looks like Chanel. Choose the model, or type its name if it isn’t in the list.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText(/No match found/)).not.toBeInTheDocument()

    // Her model isn't in the list: she types it, with the house already chosen.
    await userEvent.type(screen.getByLabelText(/Not in the list\? Type the name/), 'Trendy CC')
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled()
  })

  it('wakes the photo service when she opens the sell flow (E71)', async () => {
    const { sellService } = await import('./model/service')
    const wake = vi.spyOn(sellService, 'wake')
    await openSignedIn('/sell/new')
    await waitFor(() => expect(wake).toHaveBeenCalled())
    wake.mockRestore()
  })

  it('switches from the suggestion to choosing herself', async () => {
    await atTheSuggestion(1)
    await heading('Is this your bag?')
    await userEvent.click(screen.getByRole('button', { name: 'It’s a different model' }))
    expect(await heading('Which model is it?')).toBeInTheDocument()
    expect(screen.queryByText(/No match found/)).not.toBeInTheDocument()
  })
})

describe('S9 and S10 · the check', () => {
  it('shows the check in progress, with where she will hear', async () => {
    const id = await detailedDraft()
    const { placeholderSell } = await import('./api/placeholderSell')
    await placeholderSell.check(id)
    await placeholderSell.status(id)
    setPlaceholderDelay(60_000)
    await placeholderSell.identify(id, 'chanel', 'top-handle-flap-bag')
    await openSignedIn(`/sell/bags/${id}/check`)

    expect(await heading('We’re checking your bag.')).toBeInTheDocument()
    expect(screen.getByText('Photos received')).toBeInTheDocument()
    expect(screen.getByText(/^11 of 11 · today, \d\d:\d\d$/)).toBeInTheDocument()
    expect(screen.getByText('Checking the details')).toBeInTheDocument()
    expect(screen.getByText('By email and here')).toBeInTheDocument()
    expect(screen.getAllByText('IV · Check').length).toBeGreaterThan(0)
  })

  it('passed: the strong match and what we found', async () => {
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/check`)

    expect(await heading('Your bag passed our check.')).toBeInTheDocument()
    expect(screen.getByText('Strong match')).toBeInTheDocument()
    expect(screen.getByText('Next, choose how you’d like to sell it.')).toBeInTheDocument()
    expect(screen.getByText('Chanel Top Handle Flap Bag, Medium')).toBeInTheDocument()
    expect(screen.getByText('Lambskin · 2019 · Excellent')).toBeInTheDocument()
    expect(screen.getByText('All required photos were clear.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Choose how to sell' })).toHaveAttribute(
      'href',
      `/sell/bags/${id}/how`,
    )
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it('in review: a specialist answers within 60 minutes', async () => {
    const id = await checkedDraft({ decision: 'in_review' })
    await openSignedIn(`/sell/bags/${id}/check`)

    expect(await heading('A specialist is taking a look.')).toBeInTheDocument()
    expect(screen.getByText('In review')).toBeInTheDocument()
    expect(screen.getByText(/You’ll have an answer within 60 minutes/)).toBeInTheDocument()
    expect(screen.getByText('Specialist review')).toBeInTheDocument()
  })

  it('more photos: names each one, with a way to retake it', async () => {
    const id = await checkedDraft({ decision: 'more_photos_needed' })
    await openSignedIn(`/sell/bags/${id}/check`)

    expect(await heading('Two more photos, then we can finish.')).toBeInTheDocument()
    expect(screen.getByText('06 · Brand stamp')).toBeInTheDocument()
    expect(screen.getByText('07 · Date code')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Take the photos' })).toHaveAttribute(
      'href',
      `/sell/bags/${id}/photos/brand_stamp`,
    )
    expect(screen.getByRole('link', { name: 'Retake brand stamp' })).toBeInTheDocument()
  })

  it('declined: never says which detail, and offers the concierge', async () => {
    const id = await checkedDraft({ decision: 'declined' })
    await openSignedIn(`/sell/bags/${id}/check`)

    expect(await heading('We can’t accept this bag.')).toBeInTheDocument()
    expect(
      screen.getByText('Some details don’t match what we expect from this model.'),
    ).toBeInTheDocument()
    expect(screen.getByText(/We don’t say which detail/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Talk to the concierge' })).toBeInTheDocument()
  })

  it('opens a bag where she left it', async () => {
    const id = await checkedDraft()
    const router = await openSignedIn(`/sell/bags/${id}`)
    expect(await heading('Your bag passed our check.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/check`)
  })
})
