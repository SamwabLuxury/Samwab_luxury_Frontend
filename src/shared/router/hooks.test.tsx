import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from '@/test/memoryNavigation'
import { Link, NavLink } from './components'
import { useLocation, useSearchParams } from './hooks'

function Probe() {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  return (
    <div>
      <output aria-label="where">{`${location.pathname}${location.search}`}</output>
      <output aria-label="state">{JSON.stringify(location.state)}</output>
      <output aria-label="show">{params.get('show') ?? ''}</output>
      <button
        type="button"
        onClick={() => setParams((current) => ({ ...Object.fromEntries(current), show: '8' }))}
      >
        more
      </button>
      <Link to="/bag" state={{ from: 'probe' }}>
        bag
      </Link>
      <NavLink to="/shop" className={({ isActive }) => (isActive ? 'on' : 'off')}>
        shop
      </NavLink>
    </div>
  )
}

describe('the navigation API', () => {
  it('reads and changes the query string', async () => {
    render(
      <MemoryRouter initialPath="/shop?designer=hermes">
        <Probe />
      </MemoryRouter>,
    )
    expect(screen.getByLabelText('show')).toHaveTextContent('')
    await userEvent.click(screen.getByRole('button', { name: 'more' }))
    expect(screen.getByLabelText('where')).toHaveTextContent('/shop?designer=hermes&show=8')
    expect(screen.getByLabelText('show')).toHaveTextContent('8')
  })

  it('carries state to the next page and marks the active link', async () => {
    render(
      <MemoryRouter initialPath="/shop">
        <Probe />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'shop' })).toHaveClass('on')
    expect(screen.getByRole('link', { name: 'shop' })).toHaveAttribute('aria-current', 'page')
    await act(async () => userEvent.click(screen.getByRole('link', { name: 'bag' })))
    expect(screen.getByLabelText('where')).toHaveTextContent('/bag')
    expect(screen.getByLabelText('state')).toHaveTextContent('{"from":"probe"}')
    expect(screen.getByRole('link', { name: 'shop' })).toHaveClass('off')
  })

  it('leaves clicks with a modifier key to the browser (open in a new tab)', async () => {
    render(
      <MemoryRouter initialPath="/shop">
        <Probe />
      </MemoryRouter>,
    )
    const user = userEvent.setup()
    await user.keyboard('{Control>}')
    await user.click(screen.getByRole('link', { name: 'bag' }))
    expect(screen.getByLabelText('where')).toHaveTextContent('/shop')
  })
})
