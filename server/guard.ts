import { HttpError } from './http'

const MINUTE_MS = 60_000
const DAY_MS = 24 * 60 * MINUTE_MS
const MAX_PER_MINUTE = 8
const MAX_PER_DAY = 80

/**
 * Best-effort request limiter for serverless hosting.
 * State lives in one function instance, so it slows abuse but is not a hard cap.
 * Set a spending limit or alert at your AI provider as the real protection.
 */
const hits = new Map<string, number[]>()

export function checkRate(key: string, now = Date.now()): void {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < DAY_MS)
  if (recent.filter((t) => now - t < MINUTE_MS).length >= MAX_PER_MINUTE) {
    throw new HttpError(429, 'Too many requests so wait a minute and try again')
  }
  if (recent.length >= MAX_PER_DAY) {
    throw new HttpError(429, 'Daily limit reached for your connection so come back tomorrow')
  }
  recent.push(now)
  hits.set(key, recent)

  // Keep memory small on a long-lived instance.
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= DAY_MS)) hits.delete(k)
  }
}
