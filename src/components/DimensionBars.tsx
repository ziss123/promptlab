import { DIMENSIONS, DIMENSION_LABELS, type Dimension, type DimensionScore } from '@/lib/evaluation'

interface DimensionBarsProps {
  dimensions: Record<Dimension, DimensionScore>
  missing: string[]
}

export function DimensionBars({ dimensions, missing }: DimensionBarsProps) {
  return (
    <div className="glass-inner rounded-2xl p-4">
      <h3 className="display text-base font-semibold">Detailed analysis</h3>
      <ul className="mt-3 space-y-4">
        {DIMENSIONS.map((key) => {
          const entry = dimensions[key]
          return (
            <li key={key}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{DIMENSION_LABELS[key]}</span>
                <span className="tabular-nums font-semibold">{entry.score}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full" style={{ background: 'rgba(18,45,69,0.08)' }}>
                <div
                  className="h-full rounded-full"
                  style={{ width: `${entry.score}%`, background: 'var(--accent)', transition: 'width 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
              </div>
              {entry.note && (
                <p className="mt-1 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
                  {entry.note}
                </p>
              )}
            </li>
          )
        })}
      </ul>
      {missing.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 text-xs font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
            Missing from your prompt
          </div>
          <div className="flex flex-wrap gap-1.5">
            {missing.map((item) => (
              <span key={item} className="rounded-full px-3 py-1 text-xs font-medium" style={{ background: 'var(--surface-muted)', color: 'var(--ink-2)' }}>
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
