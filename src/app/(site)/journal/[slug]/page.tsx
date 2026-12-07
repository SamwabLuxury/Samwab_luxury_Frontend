import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { journalArticles } from '@/features/site'
import { pageMetadata } from '@/seo/site'
import { JournalArticleScreen } from '@/shell/screens/journal-article'

interface Props {
  params: Promise<{ slug: string }>
}

const find = (slug: string) => journalArticles.find((article) => article.slug === slug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = find(slug)
  if (!article) return {}
  return pageMetadata({
    title: article.title.replace(/\.$/, ''),
    description: article.intro,
    path: `/journal/${slug}`,
    image: { url: article.image.src, alt: article.image.alt },
    type: 'article',
  })
}

export default async function Page({ params }: Props) {
  if (!find((await params).slug)) notFound()
  return <JournalArticleScreen />
}
