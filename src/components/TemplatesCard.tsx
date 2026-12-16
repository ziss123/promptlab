import { useState } from 'react'
import {
  ArrowLeftRight,
  BookOpen,
  Gamepad2,
  Grid2x2,
  HandCoins,
  LayoutTemplate,
  Link,
  Link2,
  FileText,
  MoreHorizontal,
  ShieldCheck,
  ShoppingCart,
  Ticket,
  TrendingUp,
  Trophy,
  UserCircle,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { EvalMode } from '@/lib/evaluation'
import { TEMPLATES } from '@/lib/templates'

const LOOK: Record<string, { icon: LucideIcon; color: string }> = {
  'usdc-wallet': { icon: Wallet, color: '#7fb2ff' },
  checkout: { icon: ShoppingCart, color: '#b9a4ff' },
  prediction: { icon: TrendingUp, color: '#f2c46d' },
  bridge: { icon: Link2, color: '#8dd8e8' },
  profile: { icon: UserCircle, color: '#f2a3c4' },
  'tip-jar': { icon: HandCoins, color: '#6fe0c4' },
  escrow: { icon: ShieldCheck, color: '#8dd89f' },
  swap: { icon: ArrowLeftRight, color: '#acc6e9' },
  'payment-link': { icon: Link, color: '#7fb2ff' },
  raffle: { icon: Trophy, color: '#f2c46d' },
  tickets: { icon: Ticket, color: '#b9a4ff' },
  split: { icon: Users, color: '#8dd8e8' },
  platformer: { icon: Gamepad2, color: '#8dd89f' },
  explain: { icon: BookOpen, color: '#7fb2ff' },
  landing: { icon: LayoutTemplate, color: '#b9a4ff' },
  summary: { icon: FileText, color: '#acc6e9' },
}

const VISIBLE = 9

interface TemplatesCardProps {
  mode: EvalMode
  onPick: (prompt: string) => void
}

export function TemplatesCard({ mode, onPick }: TemplatesCardProps) {
  const [expanded, setExpanded] = useState(false)
  const items = TEMPLATES.filter((t) => t.mode === mode)
  const canExpand = items.length > VISIBLE + 1
  const visible = canExpand && !expanded ? items.slice(0, VISIBLE) : items

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6" aria-label="Quick templates">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="icon-tile flex size-10 items-center justify-center rounded-xl">
            <Grid2x2 className="size-5" style={{ color: 'var(--accent)' }} />
          </div>
          <h2 className="display text-xl font-semibold">Quick Templates</h2>
        </div>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Use a template to get started quickly
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {visible.map((template) => {
          const look = LOOK[template.id] ?? { icon: FileText, color: '#acc6e9' }
          const Icon = look.icon
          return (
            <button key={template.id} onClick={() => onPick(template.prompt)} title={template.blurb} className="tile flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2 text-left">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl" style={{ background: `${look.color}26` }}>
                <Icon className="size-[18px]" style={{ color: look.color }} />
              </span>
              <span className="text-sm font-semibold leading-tight">{template.title}</span>
            </button>
          )
        })}
        {canExpand && (
          <button onClick={() => setExpanded((value) => !value)} className="tile flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2 text-left">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <MoreHorizontal className="size-[18px]" style={{ color: 'var(--muted)' }} />
            </span>
            <span className="text-sm font-semibold leading-tight">{expanded ? 'Show fewer' : 'More Templates'}</span>
          </button>
        )}
      </div>
    </section>
  )
}
