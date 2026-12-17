import { ChevronRight, FileText, Hammer, History } from 'lucide-react'
import type { HistoryItem } from '@/lib/evaluation'

function ago(timestamp: number): string {
  const seconds = Math.max(1, Math.round((Date.now() - timestamp) / 1000))
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

interface ActivityCardProps {
  items: HistoryItem[]
  onSelect: (item: HistoryItem) => void
  onViewAll: () => void
}

export function ActivityCard({ items, onSelect, onViewAll }: ActivityCardProps) {
  const latest = items.slice(0, 3)

  return (
    <section className="glass-card rounded-3xl p-4" aria-label="Recent activity">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="icon-tile flex size-10 items-center justify-center rounded-xl">
            <History className="size-5" style={{ color: 'var(--accent)' }} />
          </div>
          <h2 className="display text-lg font-semibold">Recent Activity</h2>
        </div>
        {items.length > 0 && (
          <button onClick={onViewAll} className="min-h-11 px-1 text-sm font-semibold" style={{ color: 'var(--accent)' }}>
            View all
          </button>
        )}
      </div>

      {latest.length === 0 ? (
        <p className="mt-4 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
          Your evaluations appear here and stay in this browser only
        </p>
      ) : (
        <ul className="mt-3 space-y-1">
          {latest.map((item) => {
            const Icon = item.result.mode === 'arc-build' ? Hammer : FileText
            return (
              <li key={item.id}>
                <button onClick={() => onSelect(item)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-white/5">
                  <span className="icon-tile flex size-10 shrink-0 items-center justify-center rounded-xl">
                    <Icon className="size-[18px]" style={{ color: 'var(--accent)' }} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.prompt}</span>
                    <span className="block text-[0.84rem]" style={{ color: 'var(--subtle)' }}>
                      {ago(item.createdAt)}
                    </span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--muted)' }}>
                    {item.result.total}
                  </span>
                  <ChevronRight className="size-4 shrink-0" style={{ color: 'var(--subtle)' }} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
