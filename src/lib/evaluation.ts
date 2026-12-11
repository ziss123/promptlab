/**
 * Shared types and constants for prompt evaluation.
 * Imported by both the browser app and the server middleware.
 */

export const DIMENSIONS = ['clarity', 'specificity', 'context', 'utility'] as const
export type Dimension = (typeof DIMENSIONS)[number]

export const DIMENSION_LABELS: Record<Dimension, string> = {
  clarity: 'Clarity',
  specificity: 'Specificity',
  context: 'Context',
  utility: 'Utility',
}

export type EvalMode = 'prompt' | 'arc-build'

export const MAX_PROMPT_CHARS = 2000

export interface DimensionScore {
  score: number
  note: string
}

export interface EvaluationResult {
  total: number
  tips: string[]
  mode: EvalMode
  /** Which engine produced the result, shown honestly in the UI. */
  engine: 'ai' | 'rules'
  /** True when AI scoring is configured but failed, so the built-in rules were used instead. */
  aiUnavailable?: boolean
  dimensions: Record<Dimension, DimensionScore>
  missing: string[]
  improved: string
}

/** Saved in the visitor's own browser only. */
export interface HistoryItem {
  id: string
  createdAt: number
  prompt: string
  result: EvaluationResult
}

export interface StatusResponse {
  engine: 'ai' | 'rules'
}

export function scoreLabel(total: number): string {
  if (total >= 80) return 'Build-ready'
  if (total >= 60) return 'Almost there'
  if (total >= 40) return 'Needs detail'
  return 'Too vague'
}
