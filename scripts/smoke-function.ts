/**
 * Smoke test for the bundled Vercel function (api/evaluate.mjs).
 * Run `bun run build:api` first. Usage: bun run ./scripts/smoke-function.ts
 */
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

// The path is a variable so TypeScript does not need type declarations for the generated bundle.
const bundlePath = '../api/evaluate.mjs'
const { default: handler } = (await import(bundlePath)) as {
  default: (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) => Promise<void>
}

const server = createServer((req, res) => void handler(req, res))
await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

const post = async (body: unknown) => {
  const response = await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  return { status: response.status, body: (await response.json()) as Record<string, unknown> }
}

const ok = await post({ prompt: 'Build a tip jar app where fans send USDC to a creator', mode: 'arc-build' })
const result = ok.body.result as { engine?: string; aiUnavailable?: boolean; total?: number } | undefined
console.log('evaluate:', ok.status, `engine=${result?.engine}`, `aiUnavailable=${result?.aiUnavailable ?? false}`, `total=${result?.total}`)

console.log('empty prompt (expect 400):', (await post({ prompt: '' })).status)
console.log('GET (expect 405):', (await fetch(base)).status)

let limited = 0
for (let i = 0; i < 12; i++) if ((await post({ prompt: 'Create a 2D platformer game', mode: 'prompt' })).status === 429) limited++
console.log('requests rejected by the per-minute limiter (expect at least 1):', limited)

server.close()
