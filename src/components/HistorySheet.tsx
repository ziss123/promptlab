import { Clock, Trash2 } from 'lucide-react'
import { Sheet } from './Sheet'
import type { HistoryItem } from '@/lib/evaluation'

interface HistorySheetProps {
  open: boolean
  items: HistoryItem[]
  onClose: () => void
  onSelect: (item: HistoryItem) => void
  onClear: () => void
}

export function HistorySheet({ open, items, onClose, onSelect, onClear }: HistorySheetProps) {
  return (
    <Sheet open={open} title="History" onClose={onClose}>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Clock className="size-6" style={{ color: 'var(--subtle)' }} />
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            Your evaluations are saved here in this browser only
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    onSelect(item)
                    onClose()
                  }}
                  className="glass-inner flex min-h-14 w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-white/10"
                >
                  <span className="display flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold tabular-nums" style={{ background: 'var(--surface-muted)' }}>
                    {item.result.total}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{item.prompt}</span>
                    <span className="block text-xs tabular-nums" style={{ color: 'var(--subtle)' }}>
                      {new Date(item.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button onClick={onClear} className="btn-ghost mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold">
            <Trash2 className="size-4" /> Clear history
          </button>
        </>
      )}
    </Sheet>
  )
}
