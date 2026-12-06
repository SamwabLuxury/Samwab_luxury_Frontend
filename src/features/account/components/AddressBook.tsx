import { useState } from 'react'
import { isApiError } from '@/shared/api'
import { Button, TextButton } from '@/shared/ui'
import type { AddressDto } from '../api/authApi'
import { useAddressBook } from '../model/addresses'
import { AddressForm } from './AddressForm'

interface AddressBookProps {
  /** Called after any change, e.g. so checkout can show where it now delivers. */
  onChanged?: () => void
}

function lines(address: AddressDto): string {
  return [
    address.line1,
    address.line2,
    address.city,
    [address.region, address.postal_code].filter(Boolean).join(' '),
    address.country,
  ]
    .filter(Boolean)
    .join(', ')
}

/**
 * Her saved addresses (build E33): Edit and Remove on each, Make default on the others, and
 * adding one. Removing asks first; past orders keep their own copy.
 */
export function AddressBook({ onChanged }: AddressBookProps) {
  const book = useAddressBook()
  const [editing, setEditing] = useState<string>()
  const [adding, setAdding] = useState(false)
  const [confirming, setConfirming] = useState<string>()
  const [busy, setBusy] = useState<string>()
  const [problem, setProblem] = useState<string>()

  async function run(id: string, action: () => Promise<void>) {
    setBusy(id)
    setProblem(undefined)
    try {
      await action()
      onChanged?.()
    } catch (error) {
      if (isApiError(error, 'not_found')) {
        // Already gone (or not hers): show the list as it is now.
        book.reload()
      } else {
        // 422 default_address_needed and the rest: say it as the API does.
        setProblem(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
      }
    } finally {
      setBusy(undefined)
      setConfirming(undefined)
    }
  }

  const saved = () => {
    setEditing(undefined)
    setAdding(false)
    book.reload()
    onChanged?.()
  }

  if (book.status === 'loading') return <p className="text-[11px] text-muted">Loading…</p>
  if (book.status === 'error') {
    return (
      <p className="text-[11px] text-ink">
        We couldn’t load your addresses. <TextButton onClick={book.reload}>Try again</TextButton>
      </p>
    )
  }

  return (
    <div>
      {book.addresses.length > 0 && (
        <ul className="divide-y divide-line rounded-[3px] border border-line bg-white">
          {book.addresses.map((address) => (
            <li key={address.id} className="p-4 text-[11px]">
              {editing === address.id ? (
                <>
                  <AddressForm
                    address={address}
                    submitLabel="Save changes"
                    onSaved={saved}
                    onGone={() => {
                      setEditing(undefined)
                      book.reload()
                    }}
                  />
                  <TextButton className="mt-3" onClick={() => setEditing(undefined)}>
                    Cancel
                  </TextButton>
                </>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-ink">
                        {address.recipient_name}
                        {address.label && <span className="text-muted"> · {address.label}</span>}
                        {address.is_default && (
                          <span className="ml-2 font-mono text-[9px] text-gold uppercase">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-muted">{lines(address)}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap justify-end gap-x-4 gap-y-1">
                      {!address.is_default && (
                        <TextButton
                          disabled={busy === address.id}
                          onClick={() => void run(address.id, () => book.makeDefault(address.id))}
                        >
                          Make default
                        </TextButton>
                      )}
                      <TextButton onClick={() => setEditing(address.id)}>Edit</TextButton>
                      <TextButton onClick={() => setConfirming(address.id)}>Remove</TextButton>
                    </div>
                  </div>
                  {confirming === address.id && (
                    <div
                      role="alertdialog"
                      aria-label="Remove this address?"
                      className="mt-3 flex flex-wrap items-center gap-3 rounded-[2px] bg-sand/70 p-3"
                    >
                      <span className="text-ink">
                        Remove this address? Past orders keep their copy.
                      </span>
                      <Button
                        size="sm"
                        disabled={busy === address.id}
                        onClick={() => void run(address.id, () => book.remove(address.id))}
                      >
                        {busy === address.id ? 'Removing…' : 'Remove'}
                      </Button>
                      <TextButton onClick={() => setConfirming(undefined)}>Keep it</TextButton>
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {problem && (
        <p role="alert" className="mt-3 text-[11px] text-danger">
          {problem}
        </p>
      )}

      <div className="mt-4">
        {adding || book.addresses.length === 0 ? (
          <>
            <AddressForm submitLabel="Add this address" onSaved={saved} />
            {book.addresses.length > 0 && (
              <TextButton className="mt-3" onClick={() => setAdding(false)}>
                Cancel
              </TextButton>
            )}
          </>
        ) : (
          <TextButton onClick={() => setAdding(true)}>Add an address</TextButton>
        )}
      </div>
    </div>
  )
}
