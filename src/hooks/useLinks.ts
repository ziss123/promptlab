import { useCallback, useState } from 'react'

export interface LinkRecord {
  id: string
  createdAt: number
  /** Hash of the brief that was linked. */
  hash: `0x${string}`
  app: `0x${string}`
  tx: `0x${string}`
  /** True only when the app reported the linking wallet as its owner. */
  ownerVerified: boolean
}

const KEY = 'promptlab.links.v1'
const MAX_ITEMS = 100

function load(): LinkRecord[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]') as LinkRecord[]
    return Array.isArray(parsed) ? parsed.slice(0, MAX_ITEMS) : []
  } catch {
    return []
  }
}

/** App links the user published, remembered in this browser. The chain is the source of truth. */
export function useLinks() {
  const [items, setItems] = useState<LinkRecord[]>(load)

  const add = useCallback((record: Omit<LinkRecord, 'id' | 'createdAt'>) => {
    setItems((current) => {
      const next = [{ id: crypto.randomUUID(), createdAt: Date.now(), ...record }, ...current].slice(0, MAX_ITEMS)
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        // Storage may be full or blocked. The link still exists onchain.
      }
      return next
    })
  }, [])

  const forHash = useCallback((hash: string) => items.filter((item) => item.hash === hash), [items])

  return { items, add, forHash }
}
