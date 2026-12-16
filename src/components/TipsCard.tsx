import { ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react'

const TIPS = ['Be specific about what you want', 'Add context such as your audience', 'Include the desired output format']

export function TipsCard() {
  return (
    <section className="glass-card rounded-3xl p-5" aria-label="Tips">
      <div className="flex items-center gap-3">
        <div className="icon-tile flex size-10 items-center justify-center rounded-xl">
          <Lightbulb className="size-5" style={{ color: 'var(--warn)' }} />
        </div>
        <h2 className="display text-xl font-semibold">Tips</h2>
      </div>
      <ul className="mt-4 space-y-2.5">
        {TIPS.map((tip) => (
          <li key={tip} className="flex items-start gap-2.5 text-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" style={{ color: 'var(--accent)' }} />
            {tip}
          </li>
        ))}
      </ul>
      <div className="glass-inner mt-4 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm" style={{ color: 'var(--ink-2)' }}>
        <span className="text-pretty">A good prompt helps you build better on Arc</span>
        <ArrowRight className="size-4 shrink-0" style={{ color: 'var(--accent)' }} />
      </div>
    </section>
  )
}
