import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

interface StoreData {
  /** key: UTC day, value: evaluations run that day across all visitors */
  dayTotals: Record<string, number>
}

export const utcDay = (now = Date.now()) => new Date(now).toISOString().slice(0, 10)

/** Tiny JSON-file counter. Only the total per day is kept, never who made a request. */
export function createStore(filePath: string) {
  let data: StoreData = { dayTotals: {} }
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as Partial<StoreData>
    data = { dayTotals: parsed.dayTotals ?? {} }
  } catch {
    // First run: start empty.
  }

  let dirty = false
  const flush = () => {
    if (!dirty) return
    dirty = false
    try {
      mkdirSync(dirname(filePath), { recursive: true })
      const tmp = `${filePath}.tmp`
      writeFileSync(tmp, JSON.stringify(data))
      renameSync(tmp, filePath)
    } catch (error) {
      console.error('[promptlab] could not persist store', error)
    }
  }
  setInterval(flush, 2000).unref()

  return {
    totalToday: () => data.dayTotals[utcDay()] ?? 0,

    recordUse() {
      const today = utcDay()
      data = { dayTotals: { [today]: (data.dayTotals[today] ?? 0) + 1 } }
      dirty = true
    },

    flush,
  }
}

export type Store = ReturnType<typeof createStore>
