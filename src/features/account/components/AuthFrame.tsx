import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { routes } from '@/shared/config'
import { imageAsset, Media, Monogram, Wordmark } from '@/shared/ui'

const photo = imageAsset(
  'home/authentication.webp',
  'Structured leather bags with riveted straps on a shelf',
  'stone',
)

/** Full-screen split used by sign-in steps: a passported piece on the left, the form on the right. */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen bg-cream lg:grid-cols-[1fr_minmax(420px,0.8fr)]">
      <div className="relative hidden lg:block">
        <Media asset={photo} priority className="absolute inset-0" />
        <p className="absolute bottom-10 left-10 bg-espresso/95 px-4 py-3 text-cream">
          <span className="block font-mono text-[9px] text-cream/70">
            Constance 24, Etoupe · Nº 0044 05
          </span>
          <span className="mt-1 block font-serif text-lg">Every piece here has a passport.</span>
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Link
            to={routes.home}
            aria-label="Samwab home"
            className="flex items-center gap-3 text-ink"
          >
            <Monogram />
            <span aria-hidden className="h-7 w-px bg-ink/25" />
            <Wordmark className="text-lg" />
          </Link>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  )
}
