import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ZoomLens } from './ZoomLens'

function renderLens() {
  render(
    <ZoomLens size={100} zoom={2}>
      <img src="/images/bag.jpg" alt="Bag" />
    </ZoomLens>,
  )
  return screen.getByAltText('Bag').parentElement as HTMLElement
}

describe('ZoomLens', () => {
  it('follows the mouse and magnifies the photo under it', () => {
    const frame = renderLens()
    fireEvent.pointerMove(frame, { pointerType: 'mouse', clientX: 40, clientY: 60 })

    const lens = screen.getByTestId('zoom-lens')
    expect(lens).toHaveStyle({ left: '-10px', top: '10px', width: '100px' })
    expect(lens.firstElementChild).toHaveStyle({ transform: 'translate(-30px, -70px) scale(2)' })

    fireEvent.pointerLeave(frame)
    expect(screen.queryByTestId('zoom-lens')).not.toBeInTheDocument()
  })

  it('stays out of the way on touch screens', () => {
    const frame = renderLens()
    fireEvent.pointerMove(frame, { pointerType: 'touch', clientX: 40, clientY: 60 })
    expect(screen.queryByTestId('zoom-lens')).not.toBeInTheDocument()
  })
})
