import type { IncomingMessage, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { loadEnv, type Connect, type Plugin } from 'vite'
import { evaluateInput, parseInput, statusFor } from './evaluate'
import { HttpError, readJson, sendJson } from './http'
import { createStore } from './store'

/** Total evaluations per day across all visitors. There is no per-visitor limit; this only protects the AI credits from runaway use. */
const GLOBAL_DAILY_CAP = 3000

function createApi(env: Record<string, string>, root: string) {
  const store = createStore(resolve(root, 'server/data/store.json'))
  const status = () => statusFor(env)

  async function evaluate(req: IncomingMessage) {
    const input = parseInput(await readJson(req))

    if (store.totalToday() >= GLOBAL_DAILY_CAP) {
      throw new HttpError(429, 'PromptLab is at capacity today and resets at 00:00 UTC')
    }
    store.recordUse()

    return evaluateInput(env, input)
  }

  return async function handle(req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (!url.pathname.startsWith('/api/')) return next()
    try {
      switch (`${req.method} ${url.pathname}`) {
        case 'GET /api/status':
          return sendJson(res, 200, status())
        case 'POST /api/evaluate':
          return sendJson(res, 200, await evaluate(req))
        default:
          throw new HttpError(404, 'Not found')
      }
    } catch (error) {
      if (error instanceof HttpError) return sendJson(res, error.status, { error: error.message })
      console.error('[promptlab] unexpected error', error)
      return sendJson(res, 500, { error: 'Something went wrong' })
    }
  }
}

/** Vite plugin that serves the PromptLab API from the same origin as the app. */
export function promptLabApi(): Plugin {
  const attach = (middlewares: Connect.Server, mode: string, root: string) => {
    middlewares.use(createApi(loadEnv(mode, root, ''), root))
  }
  return {
    name: 'promptlab-api',
    configureServer(server) {
      attach(server.middlewares, server.config.mode, server.config.root)
    },
    configurePreviewServer(server) {
      attach(server.middlewares, server.config.mode, server.config.root)
    },
  }
}
