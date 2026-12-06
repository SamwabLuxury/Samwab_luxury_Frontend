import { useState, type FormEvent } from 'react'
import { isApiError } from '@/shared/api'
import { formatLongDate, formatTime } from '@/shared/lib/date'
import { Button, Field, TextInput } from '@/shared/ui'
import { bookCollection } from '../api/ordersApi'
import type { Collection, Order } from '../types'

interface CollectionBookingProps {
  order: Order
  collection: Collection
  reload: () => void
}

/**
 * "Book your visit": when she will come to the vault and who will collect (build E34). Shown only
 * once collecting in person is switched on.
 */
export function CollectionBooking({ order, collection, reload }: CollectionBookingProps) {
  const [at, setAt] = useState('')
  const [name, setName] = useState(collection.collectorName ?? '')
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string>()

  async function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setProblem(undefined)
    try {
      await bookCollection(order.id, {
        collection_at: new Date(at).toISOString(),
        collector_name: name.trim(),
      })
      reload()
    } catch (error) {
      setProblem(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const bookedAt =
    collection.status === 'booked' && collection.collectionAt
      ? new Date(collection.collectionAt)
      : null
  return (
    <form onSubmit={(event) => void book(event)} className="mt-4 border-t border-line pt-4">
      <p className="text-sm text-ink">
        {bookedAt
          ? `Your visit: ${formatLongDate(bookedAt)}, ${formatTime(bookedAt)}`
          : 'Book your visit to the vault.'}
      </p>
      {collection.address && (
        <p className="mt-1 text-[11px] text-muted">
          {collection.vault} · {collection.address.join(', ')} · {collection.hours}
        </p>
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="When">
          <TextInput
            type="datetime-local"
            required
            value={at}
            onChange={(event) => setAt(event.target.value)}
          />
        </Field>
        <Field label="Who will collect, as on their photo ID">
          <TextInput
            required
            maxLength={160}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
      </div>
      <Button type="submit" className="mt-3 h-10 px-6" disabled={saving}>
        {saving ? 'Saving…' : bookedAt ? 'Change your visit' : 'Book your visit'}
      </Button>
      {problem && (
        <p role="alert" className="mt-2 text-[11px] text-danger">
          {problem}
        </p>
      )}
    </form>
  )
}
