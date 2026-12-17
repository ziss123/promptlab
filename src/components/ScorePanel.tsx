import { BarChart3, Cpu, Lock, Sparkles } from 'lucide-react'
import { DIMENSIONS, DIMENSION_LABELS, scoreLabel, type Dimension, type EvaluationResult } from '@/lib/evaluation'

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const DIMENSION_COLORS: Record<Dimension, string> = {
  clarity: '#1a7a43',
  specificity: '#9a5b00',
  context: '#b0306a',
  utility: '#2457b8',
}

function toneFor(total: number) {
  if (total >= 60) return 'var(--success)'
  if (total >= 40) return 'var(--warn)'
  return 'var(--danger)'
}

interface ScorePanelProps {
  result: EvaluationResult | null
  locked: boolean
}

export function ScorePanel({ result, locked }: ScorePanelProps) {
  const total = result?.total ?? 0
  const tone = result ? toneFor(total) : 'var(--accent)'

  return (
    <section className="glass-card rounded-3xl p-4" aria-label="Prompt score">
      <div className="flex items-center gap-3">
        <div className="icon-tile flex size-10 items-center justify-center rounded-xl">
          <BarChart3 className="size-5" style={{ color: 'var(--accent)' }} />
        </div>
        <h2 className="display text-lg font-semibold">Prompt Score</h2>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="relative size-28 shrink-0">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90">
            <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="var(--track)" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke={tone}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - total / 100)}
              style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)', opacity: result ? 1 : 0 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {locked ? (
              <Lock className="size-6" style={{ color: 'var(--muted)' }} />
            ) : (
              <span className="display text-4xl font-bold tabular-nums">
                {total}
                <span className="text-base font-medium" style={{ color: 'var(--subtle)' }}>
                  /100
                </span>
              </span>
            )}
          </div>
        </div>

        <ul className="min-w-0 flex-1 space-y-2.5">
          {DIMENSIONS.map((key) => (
            <li key={key} className="flex items-center gap-2 text-sm">
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: DIMENSION_COLORS[key] }} />
              <span className="flex-1" style={{ color: 'var(--ink-2)' }}>
                {DIMENSION_LABELS[key]}
              </span>
              <span className="tabular-nums font-semibold" style={{ color: result ? 'var(--ink)' : 'var(--subtle)' }}>
                {result ? result.dimensions[key].score : '–'}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {locked && !result && (
        <p className="mt-3 text-[0.84rem] text-pretty" style={{ color: 'var(--muted)' }}>
          Your score unlocks after the receipt is confirmed
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-4">
          <div>
            <div className="display text-lg font-semibold" style={{ color: tone }}>
              {scoreLabel(total)}
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-[0.84rem]" style={{ color: 'var(--muted)' }}>
              {result.engine === 'ai' ? <Sparkles className="size-3.5" /> : <Cpu className="size-3.5" />}
              {result.engine === 'ai' ? 'Scored by AI' : result.aiUnavailable ? 'AI unavailable so built-in rules were used' : 'Scored by built-in rules'}
            </p>
          </div>

          <ul className="space-y-2.5">
            {DIMENSIONS.map((key) => {
              const entry = result.dimensions[key]
              return (
                <li key={key} className="text-[0.84rem] text-pretty" style={{ color: 'var(--muted)' }}>
                  <span className="font-semibold" style={{ color: DIMENSION_COLORS[key] }}>
                    {DIMENSION_LABELS[key]}
                  </span>{' '}
                  {entry.note}
                </li>
              )
            })}
          </ul>

          {result.tips.length > 0 && (
            <div>
              <div className="mb-2 text-[0.84rem] font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
                Quick fixes
              </div>
              <ul className="space-y-1.5 text-sm">
                {result.tips.map((tip) => (
                  <li key={tip} className="flex gap-2 text-pretty">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: 'var(--accent)' }} />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
