/**
 * For the sell-flow tests: a signed-in member, and a placeholder draft brought to any point of
 * the flow through the placeholder service itself (photos taken, details given, checked).
 */
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderAt } from '@/test/renderApp'
import {
  placeholderScenario,
  placeholderSell,
  type PlaceholderScenario,
} from './api/placeholderSell'
import { BAG_SHOTS } from './data/shots'

/** Opens `path` signed in as the placeholder member (she sells already). */
export async function openSignedIn(path: string) {
  const router = renderAt('/sign-in')
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
  await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
  void router.navigate(path)
  return router
}

export function photo(name = 'IMG_4471.jpg') {
  return new File(['x'.repeat(2048)], name, { type: 'image/jpeg' })
}

/** A draft with all eleven photos taken and passed (checks take no time in tests). */
export async function photographedDraft(): Promise<string> {
  const draft = await placeholderSell.start('bags', 'chanel')
  for (const shot of BAG_SHOTS) await placeholderSell.upload(draft.id, shot.code, photo())
  await placeholderSell.status(draft.id)
  return draft.id
}

/** …and her details given: Medium, Black, Lambskin, 2019, no date code, Excellent. */
export async function detailedDraft(): Promise<string> {
  const id = await photographedDraft()
  await placeholderSell.change(id, {
    size_label: 'Medium',
    colour: 'Black',
    material: 'Lambskin',
    production_year: 2019,
    serial_not_found: true,
    declared_condition: 'excellent',
    declared_repairs: 'None',
    completeness: ['dust_bag', 'authenticity_card'],
  })
  return id
}

/** …checked, the design confirmed, and decided as the scenario says. */
export async function checkedDraft(scenario: Partial<PlaceholderScenario> = {}): Promise<string> {
  Object.assign(placeholderScenario, scenario)
  const id = await detailedDraft()
  await placeholderSell.check(id)
  await placeholderSell.status(id)
  await placeholderSell.identify(id, 'chanel', 'top-handle-flap-bag')
  await placeholderSell.status(id)
  return id
}
