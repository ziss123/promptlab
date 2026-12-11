import { useCallback, useState } from 'react'
import type { EvaluationResult, HistoryItem } from '@/lib/evaluation'

const KEY = 'promptlab.history.v1'
const MAX_ITEMS = 30

function load(): HistoryItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]') as HistoryItem[]
    return Array.isArray(parsed) ? parsed.slice(0, MAX_ITEMS) : []
  } catch {
    return []
  }
}

/** Evaluation history kept in this browser only. Nothing is sent to a server. */
export function useHistory() {
  const [items, setItems] = useState<HistoryItem[]>(load)

  const persist = (next: HistoryItem[]) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Storage may be full or blocked. History is a convenience, so ignore.
    }
  }

  const add = useCallback((prompt: string, result: EvaluationResult) => {
    setItems((current) => {
      const next = [{ id: crypto.randomUUID(), createdAt: Date.now(), prompt, result }, ...current].slice(0, MAX_ITEMS)
      persist(next)
      return next
    })
  }, [])

  const clear = useCallback(() => {
    setItems([])
    persist([])
  }, [])

  return { items, add, clear }
}
