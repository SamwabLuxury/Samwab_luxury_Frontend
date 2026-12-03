import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useSession } from '@/features/account'
import { findProduct, toProduct, type Product } from '@/features/catalog'
import { isApiError, useQuery } from '@/shared/api'
import { env } from '@/shared/config'
import { listSaved, saveListing, unsaveListing } from '../api/savedApi'
import { BagContext, type BagContextValue } from './bagContext'
import { bagReducer, type BagState } from './bagReducer'

const usesApi = env.dataSource === 'api'

/** Guests keep the bag on the device (API reference, section 8); signing in at checkout keeps it. */
const STORAGE_KEY = 'samwab.bag.v1'

interface StoredBag extends BagState {
  /** The pieces themselves, so the bag shows without asking the API again. */
  products: Record<string, Product>
}

/** Placeholder bag contents for the design's data; the API bag starts empty. */
const placeholderState: BagState = {
  itemIds: ['kelly-28-gold-togo', 'datejust-36-jubilee'],
  savedIds: [],
}

function readStored(): StoredBag | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as StoredBag) : null
  } catch {
    return null
  }
}

function writeStored(bag: StoredBag) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bag))
  } catch {
    // Storage full or blocked (private mode): the bag still works for this visit.
  }
}

const initialStored: StoredBag | null = usesApi ? readStored() : null

export function BagProvider({ children }: { children: ReactNode }) {
  const { user } = useSession()
  const [state, dispatch] = useReducer(
    bagReducer,
    initialStored ?? (usesApi ? { itemIds: [], savedIds: [] } : placeholderState),
  )
  const [known, setKnown] = useState<Record<string, Product>>(initialStored?.products ?? {})
  const [savedError, setSavedError] = useState<string | null>(null)

  const remember = useCallback((product: Product) => {
    setKnown((current) =>
      current[product.id] === product ? current : { ...current, [product.id]: product },
    )
  }, [])
  const resolve = useCallback(
    (ids: readonly string[]): Product[] =>
      ids
        .map((id) => known[id] ?? findProduct(id))
        .filter((product): product is Product => product !== undefined),
    [known],
  )

  // Signed in with the API, "Save for later" lives on her account; otherwise on this device.
  const savedOnAccount = usesApi && user !== null
  const savedQuery = useQuery(savedOnAccount ? `saved:${user.email}` : null, (signal) =>
    listSaved(signal),
  )
  const accountSaved = useMemo(
    () => (savedQuery.data ?? []).map((listing) => toProduct(listing)),
    [savedQuery.data],
  )
  const reloadSaved = savedQuery.retry

  // Pieces saved as a guest move to her account once she signs in.
  const movingGuestSaves = useRef(false)
  useEffect(() => {
    if (!savedOnAccount || state.savedIds.length === 0 || movingGuestSaves.current) return
    movingGuestSaves.current = true
    const ids = [...state.savedIds]
    void Promise.allSettled(ids.map((id) => saveListing(id))).then(() => {
      dispatch({ type: 'forgetSaved', ids })
      movingGuestSaves.current = false
      reloadSaved()
    })
  }, [savedOnAccount, state.savedIds, reloadSaved])

  useEffect(() => {
    if (!usesApi) return
    const ids = new Set([...state.itemIds, ...state.savedIds])
    const products = Object.fromEntries(Object.entries(known).filter(([id]) => ids.has(id)))
    writeStored({ ...state, products })
  }, [state, known])

  const value = useMemo<BagContextValue>(() => {
    const items = resolve(state.itemIds)
    const fail = (error: unknown) =>
      setSavedError(isApiError(error) ? error.message : 'Something went wrong. Please try again.')

    return {
      items,
      saved: savedOnAccount ? accountSaved : resolve(state.savedIds),
      count: items.length,
      subtotal: items.reduce((sum, item) => sum + item.price, 0),
      add: (product) => {
        remember(product)
        dispatch({ type: 'add', id: product.id })
      },
      remove: (id) => dispatch({ type: 'remove', id }),
      saveForLater: (id) => {
        setSavedError(null)
        if (!savedOnAccount) {
          dispatch({ type: 'saveForLater', id })
          return
        }
        dispatch({ type: 'remove', id })
        saveListing(id).then(reloadSaved, (error: unknown) => {
          // Not saved (e.g. 200 already): keep it in the bag rather than lose it.
          dispatch({ type: 'add', id })
          fail(error)
        })
      },
      moveToBag: (id) => {
        setSavedError(null)
        if (!savedOnAccount) {
          dispatch({ type: 'moveToBag', id })
          return
        }
        const product = accountSaved.find((candidate) => candidate.id === id)
        if (product) remember(product)
        dispatch({ type: 'add', id })
        unsaveListing(id).then(reloadSaved, fail)
      },
      clear: () => dispatch({ type: 'clear' }),
      savedError,
    }
  }, [state, resolve, remember, savedOnAccount, accountSaved, reloadSaved, savedError])

  return <BagContext value={value}>{children}</BagContext>
}
