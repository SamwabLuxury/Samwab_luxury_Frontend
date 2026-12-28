/**
 * Sample desk for placeholder mode (no API): one bag on sale with an offer, one sold, and one kept
 * in the vault and not for sale (F41).
 */
import { getProduct } from '@/features/catalog'
import type { DeskListing, DeskService, DeskVaultPiece } from './deskApi'

function sampleVault(): DeskVaultPiece[] {
  const kelly = getProduct('kelly-28-gold-togo')
  return [
    {
      id: 'v-kelly',
      title: kelly.name,
      brand: kelly.designer,
      passportNumber: kelly.passportNumber,
      where: 'Vault 1 · shelf 14-B',
      image: kelly.image,
    },
  ]
}

let vault: DeskVaultPiece[] | null = null

/** Tests: start from given vault pieces (null: the sample). */
export function setPlaceholderVault(next: DeskVaultPiece[] | null) {
  vault = next
}

function sample(): DeskListing[] {
  const flap = getProduct('lady-dior-medium')
  const constance = getProduct('constance-24-etoupe')
  const inThreeDays = new Date(Date.now() + 3 * 86_400_000).toISOString()
  return [
    {
      id: flap.id,
      title: flap.name,
      brand: flap.designer,
      passportNumber: flap.passportNumber,
      status: 'live',
      price: 4900,
      takesOffers: true,
      openOffers: 1,
      bestOffer: { amount: 4400, expiresAt: inThreeDays, conversationId: 'c-lady-dior' },
      dropNumber: null,
      authenticated: false,
      image: flap.image,
    },
    {
      id: constance.id,
      title: constance.name,
      brand: constance.designer,
      passportNumber: constance.passportNumber,
      status: 'sold',
      price: 9800,
      takesOffers: false,
      openOffers: 0,
      bestOffer: null,
      dropNumber: null,
      authenticated: true,
      image: constance.image,
    },
  ]
}

let listings: DeskListing[] | null = null

/** Tests: start from a given desk (none: the sample). */
export function setPlaceholderDesk(next: DeskListing[] | null) {
  listings = next
}

export const placeholderDesk: DeskService = {
  async listings() {
    return listings ?? sample()
  },
  async summary() {
    const all = listings ?? sample()
    return {
      live: all.filter((each) => each.status === 'live' || each.status === 'matched').length,
      sold: all.filter((each) => each.status === 'sold').length,
      openOffers: all.reduce((sum, each) => sum + each.openOffers, 0),
      inVault: (vault ?? sampleVault()).length,
    }
  },
  async vaultPieces() {
    return vault ?? sampleVault()
  },
}
