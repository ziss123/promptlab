import { evaluateWithRules } from '../../server/rules'
import {
  DIMENSIONS,
  MAX_PROMPT_CHARS,
  type EvalMode,
  type EvaluationResult,
  type StatusResponse,
} from './evaluation'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type EvaluateResponse = { result: EvaluationResult; status: StatusResponse }

async function call<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = (await response.json().catch(() => ({}))) as { error?: string }
  if (!response.ok) throw new ApiError(response.status, data.error ?? 'Request failed')
  return data as T
}

/**
 * Runs the built-in rule-based scorer in the browser.
 * Used when the app is hosted as static files and there is no /api server.
 */
function evaluateLocally(prompt: string, mode: EvalMode): EvaluateResponse {
  const text = prompt.trim()
  if (text.length < 3) throw new ApiError(400, 'Write a prompt first')
  if (text.length > MAX_PROMPT_CHARS) throw new ApiError(400, `Prompts are limited to ${MAX_PROMPT_CHARS} characters`)

  const raw = evaluateWithRules(text, mode)
  const total = Math.round(DIMENSIONS.reduce((sum, key) => sum + raw.dimensions[key].score, 0) / DIMENSIONS.length)
  const tips = raw.tips.length > 0 ? raw.tips : ['Add more detail about the audience, platform, and expected output.']
  return {
    result: { total, tips, mode, engine: 'rules', dimensions: raw.dimensions, missing: raw.missing, improved: raw.improved },
    status: { engine: 'rules' },
  }
}

export const api = {
  async evaluate(prompt: string, mode: EvalMode): Promise<EvaluateResponse> {
    try {
      const data = await call<Partial<EvaluateResponse>>('/api/evaluate', { prompt, mode })
      if (data.result?.dimensions && data.status) return data as EvaluateResponse
    } catch (error) {
      // 404 or 405 means there is no API server (static hosting). Any other error is real and is shown.
      if (!(error instanceof ApiError) || (error.status !== 404 && error.status !== 405)) throw error
    }
    return evaluateLocally(prompt, mode)
  },
}
