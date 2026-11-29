import { Card, DescriptionList, Eyebrow, type DescriptionItem } from '@/shared/ui'

interface TermsCardProps {
  title: string
  items: readonly DescriptionItem[]
  note: string
}

/** Small ledger card, e.g. storage or payout terms. */
export function TermsCard({ title, items, note }: TermsCardProps) {
  return (
    <Card tone="paper" className="p-5">
      <Eyebrow tone="muted">{title}</Eyebrow>
      <DescriptionList monoValues dividers={false} className="mt-3" items={items} />
      <p className="mt-3 border-t border-line pt-3 text-[10px] text-muted">{note}</p>
    </Card>
  )
}
