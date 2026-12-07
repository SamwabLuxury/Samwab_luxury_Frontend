import type { Metadata } from 'next'
import { pageMetadata } from '@/seo/site'
import { LegalDocumentScreen } from '@/shell/screens/legal-document'

interface Props {
  params: Promise<{ kind: string }>
}

/** "privacy_policy" → "Privacy policy". */
const titleOf = (kind: string) => {
  const words = kind.replace(/[_-]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params
  return pageMetadata({ title: titleOf(kind), path: `/terms/${kind}` })
}

export default function Page() {
  return <LegalDocumentScreen />
}
