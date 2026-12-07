import { useDrops } from '@/features/drops'
import { Container } from '@/shared/ui'
import { DropBanner } from '../components/DropBanner'
import { DropShowcase } from '../components/DropShowcase'
import { VaultSection } from '../components/VaultSection'
import { vaultInventory } from '../data/vaultInventory'

/** Shop, drop first: the open drop leads (when there is one), the always-on vault follows. */
export function ShopPage() {
  const open = useDrops().schedule.open

  return (
    <>
      {open && (
        <Container className="space-y-5 pt-6 md:space-y-6 md:pt-10">
          <DropBanner drop={open} />
          <DropShowcase drop={open} />
        </Container>
      )}
      <VaultSection inventory={vaultInventory} />
    </>
  )
}
