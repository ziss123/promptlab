import { Cpu, ListChecks, Sparkles } from 'lucide-react'
import { scoreLabel, type EvaluationResult } from '@/lib/evaluation'

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function toneFor(total: number) {
  if (total >= 60) return 'var(--success)'
  if (total >= 40) return 'var(--warn)'
  return 'var(--danger)'
}

export function ScoreCard({ result }: { result: EvaluationResult }) {
  const tone = toneFor(result.total)
  return (
    <div className="glass-inner rounded-2xl p-4">
      <div className="flex items-center gap-5">
        <div className="relative size-32 shrink-0">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90">
            <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="rgba(18,45,69,0.1)" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke={tone}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - result.total / 100)}
              style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="display text-4xl font-bold tabular-nums">{result.total}</span>
            <span className="text-xs tabular-nums" style={{ color: 'var(--subtle)' }}>
              out of 100
            </span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="display text-2xl font-semibold" style={{ color: tone }}>
            {scoreLabel(result.total)}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted)' }}>
            {result.engine === 'ai' ? <Sparkles className="size-3.5" /> : <Cpu className="size-3.5" />}
            {result.engine === 'ai' ? 'Scored by AI' : result.aiUnavailable ? 'AI unavailable so built-in rules were used' : 'Scored by built-in rules'}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
          <ListChecks className="size-3.5" /> Quick fixes
        </div>
        <ul className="space-y-1.5 text-sm">
          {result.tips.map((tip) => (
            <li key={tip} className="flex gap-2 text-pretty">
              <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: 'var(--accent-hover)' }} />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
