'use client'

import '@/shell/styles/globals.css'

/**
 * The last resort, when the site's own frame fails: plain markup with no providers, so it
 * cannot fail the same way. Every other error shows RouteErrorPage inside the site.
 */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-espresso p-6 text-center text-white">
        <main className="max-w-md">
          <p className="font-serif text-6xl text-gold">Sorry.</p>
          <h1 className="mt-4 font-serif text-2xl font-normal">
            Something went wrong on our side.
          </h1>
          <p className="mt-3 text-sm text-white/80">
            Nothing you did, and your bag is saved. Try again in a minute.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 border border-white px-4 py-2 text-xs tracking-wide uppercase"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
