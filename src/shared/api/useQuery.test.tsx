import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QuerySeedProvider } from './QuerySeed'
import { clearQueryCache, useQuery } from './useQuery'

function Show({ id, fetcher }: { id: string; fetcher: () => Promise<string> }) {
  const result = useQuery(id, fetcher)
  return (
    <p>
      {result.status}:{result.data ?? '-'}
      <button type="button" onClick={result.retry}>
        retry
      </button>
    </p>
  )
}

afterEach(() => clearQueryCache())

describe('useQuery with answers from the server', () => {
  it('shows the seeded answer at once and does not ask the API again for it', async () => {
    const fetcher = vi.fn(() => Promise.resolve('fresh'))
    render(
      <QuerySeedProvider seed={{ pieces: 'from the server' }}>
        <Show id="pieces" fetcher={fetcher} />
      </QuerySeedProvider>,
    )
    expect(screen.getByText('success:from the server')).toBeInTheDocument()
    await act(() => Promise.resolve())
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('does not ask again for a seeded key that several components read', async () => {
    const fetcher = vi.fn(() => Promise.resolve('fresh'))
    render(
      <QuerySeedProvider seed={{ drops: 'from the server' }}>
        <Show id="drops" fetcher={fetcher} />
        <Show id="drops" fetcher={fetcher} />
      </QuerySeedProvider>,
    )
    await act(() => Promise.resolve())
    expect(screen.getAllByText('success:from the server')).toHaveLength(2)
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('asks the API when retried, or for a key the server did not answer', async () => {
    const fetcher = vi.fn(() => Promise.resolve('fresh'))
    render(
      <QuerySeedProvider seed={{ pieces: 'from the server' }}>
        <Show id="pieces" fetcher={fetcher} />
        <Show id="other" fetcher={fetcher} />
      </QuerySeedProvider>,
    )
    expect(screen.getByText('loading:-')).toBeInTheDocument()
    expect(await screen.findByText('success:fresh')).toBeInTheDocument()
    expect(fetcher).toHaveBeenCalledTimes(1)

    await act(async () => screen.getAllByRole('button', { name: 'retry' })[0]?.click())
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('adds a nested seed to the one above it', () => {
    render(
      <QuerySeedProvider seed={{ drops: 'drops' }}>
        <QuerySeedProvider seed={{ pieces: 'pieces' }}>
          <Show id="drops" fetcher={() => new Promise(() => undefined)} />
          <Show id="pieces" fetcher={() => new Promise(() => undefined)} />
        </QuerySeedProvider>
      </QuerySeedProvider>,
    )
    expect(screen.getByText('success:drops')).toBeInTheDocument()
    expect(screen.getByText('success:pieces')).toBeInTheDocument()
  })
})
