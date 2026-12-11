import type { MetadataRoute } from 'next'
import type { Paginated } from '@/shared/api'
import { products, type ListingDto } from '@/features/catalog'
import { journalArticles } from '@/features/site'
import { trustTopics } from '@/features/trust'
import { paths, routes } from '@/shared/config'
import { readApi, usesApi } from '@/seo/api'
import { absoluteUrl } from '@/seo/site'

// Built when asked for, so new pieces appear without a deploy.
export const dynamic = 'force-dynamic'

async function pieceIds(): Promise<string[]> {
  if (!usesApi()) return products.map((product) => product.id)
  const answer = await readApi<Paginated<ListingDto>>('/api/v1/listings/?page_size=100')
  return answer.status === 'ok' ? answer.data.results.map((listing) => listing.id) : []
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    routes.home,
    routes.shop,
    routes.vault,
    routes.sellWithUs,
    routes.verify,
    routes.terms,
    routes.joinList,
    routes.status,
    ...journalArticles.map((article) => paths.journalArticle(article.slug)),
    ...trustTopics.map((topic) => paths.trust(topic.id)),
    ...(await pieceIds()).map((id) => paths.piece(id)),
  ]
  return pages.map((path) => ({ url: absoluteUrl(path) }))
}
