import { currentDrop } from '@/features/drops'
import { Container } from '@/shared/ui'
import { DropBanner } from '../components/DropBanner'
import { DropShowcase } from '../components/DropShowcase'
import { VaultSection } from '../components/VaultSection'
import { vaultInventory } from '../data/vaultInventory'

/** Shop, drop first: the open drop leads, the always-on vault follows. */
export function ShopPage() {
  return (
    <>
      <Container className="space-y-6 pt-10">
        <DropBanner drop={currentDrop} />
        <DropShowcase drop={currentDrop} />
      </Container>
      <VaultSection inventory={vaultInventory} />
    </>
  )
}
