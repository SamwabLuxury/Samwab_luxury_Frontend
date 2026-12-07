import { render } from '@testing-library/react'
import { createMockAuthService } from '@/features/account'
import { AppProviders } from '@/shell/providers/AppProviders'
import { createMemoryHistory } from '@/test/memoryHistory'
import { MemoryApp } from '@/test/memoryNavigation'

/** Mounts the whole site at `path`, with fresh placeholder accounts, and returns its router. */
export function renderAt(path: string) {
  const router = createMemoryHistory(path)
  render(
    <AppProviders auth={createMockAuthService()}>
      <MemoryApp history={router} />
    </AppProviders>,
  )
  return router
}
