import { permanentRedirect } from 'next/navigation'

/** Kept for the order emails’ default link. */
export default async function Page({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  permanentRedirect(`/orders/${encodeURIComponent(orderId)}`)
}
