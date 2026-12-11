import {
  DIMENSIONS,
  MAX_PROMPT_CHARS,
  type EvalMode,
  type EvaluationResult,
  type StatusResponse,
} from '../src/lib/evaluation'
import { aiConfigured, runEvaluation, type Env } from './ai'
import { HttpError } from './http'

export interface EvaluateInput {
  prompt: string
  mode: EvalMode
}

/** Validates the request body. Shared by the dev server and the Vercel function. */
export function parseInput(body: unknown): EvaluateInput {
  const input = (typeof body === 'object' && body !== null ? body : {}) as { prompt?: unknown; mode?: unknown }
  const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : ''
  if (prompt.length < 3) throw new HttpError(400, 'Write a prompt first')
  if (prompt.length > MAX_PROMPT_CHARS) throw new HttpError(400, `Prompts are limited to ${MAX_PROMPT_CHARS} characters`)
  return { prompt, mode: input.mode === 'arc-build' ? 'arc-build' : 'prompt' }
}

export const statusFor = (env: Env): StatusResponse => ({ engine: aiConfigured(env) ? 'ai' : 'rules' })

/** Runs one evaluation and shapes the response. */
export async function evaluateInput(env: Env, input: EvaluateInput): Promise<{ result: EvaluationResult; status: StatusResponse }> {
  const { raw, engine, aiFailed } = await runEvaluation(env, input.prompt, input.mode)
  const total = Math.round(DIMENSIONS.reduce((sum, key) => sum + raw.dimensions[key].score, 0) / DIMENSIONS.length)
  const tips = raw.tips.length > 0 ? raw.tips : ['Add more detail about the audience, platform, and expected output.']

  const result: EvaluationResult = {
    total,
    tips,
    mode: input.mode,
    engine,
    ...(aiFailed ? { aiUnavailable: true } : {}),
    dimensions: raw.dimensions,
    missing: raw.missing,
    improved: raw.improved,
  }
  return { result, status: statusFor(env) }
}
