import { motion } from 'framer-motion'
import { FileSearch, Lock } from 'lucide-react'
import type { EvaluationResult } from '@/lib/evaluation'
import { DimensionBars } from './DimensionBars'
import { ScoreCard } from './ScoreCard'

interface ResultPanelProps {
  result: EvaluationResult | null
  busy: boolean
  /** The result is finished but hidden until the receipt transaction is confirmed. */
  locked?: boolean
}

const STEPS = ['Write your idea', 'Get your score', 'Copy the improved prompt', 'Build it in Arc Studio']

export function ResultPanel({ result, busy, locked = false }: ResultPanelProps) {
  if (locked && !result) {
    return (
      <section className="glass-card flex flex-col rounded-3xl p-5 sm:p-6">
        <div className="flex size-11 items-center justify-center rounded-2xl" style={{ background: 'var(--surface-muted)' }}>
          <Lock className="size-5" style={{ color: 'var(--muted)' }} />
        </div>
        <h2 className="display mt-4 text-xl font-semibold">Your result is ready</h2>
        <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          Confirm the receipt in your wallet to reveal your score and analysis
        </p>
      </section>
    )
  }

  if (busy && !result) {
    return (
      <section className="glass-card rounded-3xl p-5 sm:p-6" aria-busy="true">
        <div className="space-y-3">
          <div className="h-40 animate-pulse rounded-2xl" style={{ background: 'rgba(18,45,69,0.06)' }} />
          <div className="h-32 animate-pulse rounded-2xl" style={{ background: 'rgba(18,45,69,0.06)' }} />
        </div>
      </section>
    )
  }

  if (!result) {
    return (
      <section className="glass-card flex flex-col rounded-3xl p-5 sm:p-6">
        <div className="flex size-11 items-center justify-center rounded-2xl" style={{ background: 'var(--surface-muted)' }}>
          <FileSearch className="size-5" style={{ color: 'var(--muted)' }} />
        </div>
        <h2 className="display mt-4 text-xl font-semibold">Your results appear here</h2>
        <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          Get your score and a four-part analysis plus an improved prompt at no cost
        </p>
        <ol className="mt-5 space-y-2.5">
          {STEPS.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-sm">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums" style={{ background: 'var(--surface-muted)' }}>
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>
    )
  }

  return (
    <motion.section
      key={`${result.total}-${result.improved}`}
      className="glass-card space-y-3 rounded-3xl p-4 sm:p-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: busy ? 0.6 : 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <ScoreCard result={result} />
      <DimensionBars dimensions={result.dimensions} missing={result.missing} />
    </motion.section>
  )
}
