import { useId, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button, Drawer } from '@/shared/ui'
import { vaultOptions } from '../data/holdings.mock'
import type { Holding, VaultOption } from '../types'
import { HoldingHeader } from './HoldingHeader'

interface KeepSellSendDrawerProps {
  holding: Holding
  onClose: () => void
}

/** "What next for it?": keep a vaulted piece, sell it, or have it sent. */
export function KeepSellSendDrawer({ holding, onClose }: KeepSellSendDrawerProps) {
  const name = useId()
  const [choice, setChoice] = useState<VaultOption['id']>('keep')
  const [done, setDone] = useState<VaultOption>()
  const selected = vaultOptions.find((option) => option.id === choice) ?? vaultOptions[0]
  const { product } = holding

  return (
    <Drawer title={done ? 'Done.' : 'What next for it?'} onClose={onClose}>
      <HoldingHeader
        product={product}
        detail={`Nº ${product.passportNumber} · ${product.custody} · ${holding.statusNote.split(' · ')[0]}`}
      />

      {done ? (
        <div className="mt-6 border-t border-line pt-6">
          <p className="text-xs text-ink">{done.done}</p>
          <Button className="mt-6 h-11 w-full" onClick={onClose}>
            Back to My Vault
          </Button>
        </div>
      ) : (
        <>
          <div
            role="radiogroup"
            aria-label="What next"
            className="mt-6 space-y-3 border-t border-line pt-6"
          >
            {vaultOptions.map((option) => (
              <label
                key={option.id}
                className={cn(
                  'flex cursor-pointer gap-3 rounded-[2px] border p-4',
                  choice === option.id ? 'border-ink bg-white' : 'border-line bg-paper',
                )}
              >
                <input
                  type="radio"
                  name={name}
                  checked={choice === option.id}
                  onChange={() => setChoice(option.id)}
                  className="mt-0.5 size-4 shrink-0 accent-espresso"
                />
                <span>
                  <span className="block text-xs text-ink">{option.title}</span>
                  <span className="mt-1 block text-[10px] text-muted">{option.body}</span>
                  <span className="mt-1.5 block font-mono text-[9px] text-gold uppercase">
                    {option.note}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {selected && (
            <Button className="mt-5 h-11 w-full" onClick={() => setDone(selected)}>
              {selected.confirm}
            </Button>
          )}
          <p className="mt-3 text-[10px] text-muted">
            We remind you 14 days before free storage ends, by email and WhatsApp.
          </p>
        </>
      )}
    </Drawer>
  )
}
