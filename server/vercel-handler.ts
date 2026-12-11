import type { IncomingMessage, ServerResponse } from 'node:http'
import { evaluateInput, parseInput } from './evaluate'
import { checkRate } from './guard'
import { HttpError, clientIp, readJson, sendJson } from './http'

/**
 * Vercel serverless function for POST /api/evaluate.
 * Bundled into api/evaluate.mjs by `bun run build:api`. Reads AI_BASE_URL, AI_API_KEY and AI_MODEL from the environment.
 */
export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse): Promise<void> {
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed')
    checkRate(clientIp(req))
    const body = req.body !== undefined ? req.body : await readJson(req)
    const env = process.env as Record<string, string>
    sendJson(res, 200, await evaluateInput(env, parseInput(body)))
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(res, error.status, { error: error.message })
      return
    }
    console.error('[promptlab] unexpected error', error)
    sendJson(res, 500, { error: 'Something went wrong' })
  }
}
