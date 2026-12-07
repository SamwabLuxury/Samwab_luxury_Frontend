import { useRef, useState } from 'react'
import { Link, useNavigate } from '@/shared/router'
import { products } from '@/features/catalog'
import { paths, routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { useDismiss } from '@/shared/lib/useDismiss'
import { Container, Media } from '@/shared/ui'

const HOUSES = ['Hermès', 'Chanel', 'Rolex', 'Cartier', 'Dior'] as const
const MAX_RESULTS = 3

/** Search across pieces and houses; six digits open that passport. */
export function SearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const panelRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  useDismiss(panelRef, onClose)

  const needle = query.trim().toLowerCase()
  const digits = query.replace(/\D/g, '')
  const results = needle
    ? products
        .filter((product) =>
          `${product.designer} ${product.name} ${product.passportNumber}`
            .toLowerCase()
            .includes(needle),
        )
        .slice(0, MAX_RESULTS)
    : []

  function go(to: string) {
    onClose()
    navigate(to)
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink/45">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="bg-cream py-6 shadow-xl"
      >
        <Container>
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              if (digits.length === 6) go(`${routes.verify}?n=${digits}`)
              else if (results[0]) go(paths.piece(results[0].id))
            }}
            className="flex items-center gap-4 border-b border-ink/60 pb-2"
          >
            <input
              autoFocus
              type="search"
              aria-label="Search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent font-serif text-3xl text-ink focus:outline-none"
            />
            <button
              type="button"
              aria-label="Close search"
              onClick={onClose}
              className="size-7 rounded-full border border-ink/40 text-sm"
            >
              ×
            </button>
          </form>
          <p className="mt-2 text-[10px] text-muted">
            Search pieces, houses or a passport Nº. Typing six digits opens that passport.
          </p>

          {results.length > 0 && (
            <ul className="mt-4 grid gap-4 sm:grid-cols-3">
              {results.map((product) => (
                <li key={product.id}>
                  <Link
                    to={paths.piece(product.id)}
                    onClick={onClose}
                    className="flex items-center gap-3"
                  >
                    <Media asset={product.image} className="size-12 shrink-0" />
                    <span>
                      <span className="block font-serif text-lg text-ink">{product.name}</span>
                      <span className="block font-mono text-[9px] text-muted">
                        Nº {product.passportNumber} ·{' '}
                        {product.status === 'sold' ? 'Sold' : formatPrice(product.price)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 flex flex-wrap items-center gap-4 text-[10px] text-muted">
            Houses
            {HOUSES.map((house) => (
              <Link
                key={house}
                to={`${routes.shop}?designer=${encodeURIComponent(house)}`}
                onClick={onClose}
                className="text-ink underline underline-offset-4"
              >
                {house}
              </Link>
            ))}
          </p>
        </Container>
      </div>
    </div>
  )
}
