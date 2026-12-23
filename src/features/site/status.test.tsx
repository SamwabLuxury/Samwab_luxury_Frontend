import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderAt } from '@/test/renderApp'
import { serviceState } from './model/siteStatus'

describe('status page (F36, E69)', () => {
  it('shows what the server checked, and leaves the concierge off the list', async () => {
    renderAt('/status')
    expect(await screen.findByText(/^services working · checked /)).toBeVisible()
    const rows = within(
      screen.getAllByRole('list').find((list) => /Payments/.test(list.textContent ?? ''))!,
    )
      .getAllByRole('listitem')
      .map((row) => row.textContent)
    expect(rows).toEqual([
      'Shop and piece pagesWorking',
      'Checkout, United StatesWorking',
      'Passports and VerifyWorking',
      'PaymentsWorking',
    ])
    expect(screen.getByText('4/4')).toBeVisible()
  })

  it('marks a row down when anything it needs is down', () => {
    const status = {
      checked_at: '2026-12-23T10:00:00Z',
      database: 'working',
      payments: 'down',
    } as const
    expect(serviceState(['database'], status, false)).toBe('working')
    expect(serviceState(['database', 'payments'], status, false)).toBe('down')
    expect(serviceState(['payments'], { ...status, payments: 'not_set_up' }, false)).toBe(
      'not_set_up',
    )
    expect(serviceState(['database'], undefined, true)).toBe('not_answering')
    expect(serviceState(['database'], undefined, false)).toBe('checking')
  })
})
