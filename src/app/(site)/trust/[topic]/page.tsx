import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { trustTopics } from '@/features/trust'
import { pageMetadata } from '@/seo/site'
import { TrustScreen } from '@/shell/screens/trust'

interface Props {
  params: Promise<{ topic: string }>
}

const find = (id: string) => trustTopics.find((topic) => topic.id === id)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic: id } = await params
  const topic = find(id)
  if (!topic) return {}
  return pageMetadata({
    title: topic.title.replace(/\.$/, ''),
    description: topic.intro,
    path: `/trust/${id}`,
    image: { url: topic.image.src, alt: topic.image.alt },
  })
}

export default async function Page({ params }: Props) {
  if (!find((await params).topic)) notFound()
  return <TrustScreen />
}
