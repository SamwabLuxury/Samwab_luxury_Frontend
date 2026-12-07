import { useSearchParams } from '@/shared/router'
import { paths } from '@/shared/config'
import { Button, DescriptionList, Drawer, Eyebrow, TextLink } from '@/shared/ui'

/** "Talk to a person": opens over any page when the URL has ?concierge=open. */
export function ConciergeDrawer() {
  const [params, setParams] = useSearchParams()
  if (params.get('concierge') !== 'open') return null

  const close = () =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.delete('concierge')
        return next
      },
      { replace: true, preventScrollReset: true },
    )

  return (
    <Drawer title="Talk to a person." onClose={close}>
      <Eyebrow className="-mt-4 mb-4">Concierge</Eyebrow>
      <p className="text-xs text-ink/80">
        Questions about a piece, a passport, an order or selling: we answer on WhatsApp, from one
        number only.
      </p>
      <Button className="mt-5 h-11 w-full" disabled title="Number to be confirmed">
        Open WhatsApp
      </Button>
      <DescriptionList
        className="mt-5 border-y border-line"
        items={[
          { label: 'Number', value: 'To be confirmed' },
          { label: 'Hours', value: 'To be confirmed' },
          { label: 'Usual reply', value: 'To be confirmed' },
          { label: 'Email', value: 'To be confirmed' },
        ]}
      />
      <p className="mt-4 text-[10px] text-muted">
        We will never ask for your password or a card security code. If someone does, it isn’t us.
      </p>
      <TextLink to={paths.trust('channels')} className="mt-3">
        Our official channels
      </TextLink>
    </Drawer>
  )
}
