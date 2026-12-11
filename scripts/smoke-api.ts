/**
 * Smoke test for the PromptLab API.
 * Usage: bun run smoke   (the dev server must be running)
 */
const BASE = process.env.SMOKE_BASE_URL ?? 'http://localhost:5173'

async function call(path: string, body?: unknown) {
  const response = await fetch(`${BASE}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: response.status, body: (await response.json()) as Record<string, unknown> }
}

const status = await call('/api/status')
console.log('status:', status.status, JSON.stringify(status.body))

const ok = await call('/api/evaluate', { prompt: 'Create a 2D platformer game.', mode: 'prompt' })
const result = ok.body.result as Record<string, unknown> | undefined
console.log('evaluate:', ok.status, result ? Object.keys(result).join(',') : String(ok.body.error))

const arc = await call('/api/evaluate', { prompt: 'Build a tip jar app where fans send USDC to a creator.', mode: 'arc-build' })
console.log('arc-build:', arc.status, String((arc.body.result as { improved?: string } | undefined)?.improved ?? arc.body.error).slice(0, 120))

const empty = await call('/api/evaluate', { prompt: '', mode: 'prompt' })
console.log('empty prompt (expect 400):', empty.status)
const missing = await call('/api/unknown')
console.log('unknown route (expect 404):', missing.status)
