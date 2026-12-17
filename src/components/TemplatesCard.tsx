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
  'usdc-wallet': { icon: Wallet, color: '#2457b8' },
  checkout: { icon: ShoppingCart, color: '#6a47c2' },
  prediction: { icon: TrendingUp, color: '#9a5b00' },
  bridge: { icon: Link2, color: '#1a7a8f' },
  profile: { icon: UserCircle, color: '#b0306a' },
  'tip-jar': { icon: HandCoins, color: '#13806a' },
  escrow: { icon: ShieldCheck, color: '#1a7a43' },
  swap: { icon: ArrowLeftRight, color: '#3d5a80' },
  'payment-link': { icon: Link, color: '#2457b8' },
  raffle: { icon: Trophy, color: '#9a5b00' },
  tickets: { icon: Ticket, color: '#6a47c2' },
  split: { icon: Users, color: '#1a7a8f' },
  platformer: { icon: Gamepad2, color: '#1a7a43' },
  explain: { icon: BookOpen, color: '#2457b8' },
  landing: { icon: LayoutTemplate, color: '#6a47c2' },
  summary: { icon: FileText, color: '#3d5a80' },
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
    <section className="glass-card rounded-3xl p-4 sm:p-5" aria-label="Quick templates">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="icon-tile flex size-10 items-center justify-center rounded-xl">
            <Grid2x2 className="size-5" style={{ color: 'var(--accent)' }} />
          </div>
          <h2 className="display text-lg font-semibold">Quick Templates</h2>
        </div>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Use a template to get started quickly
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {visible.map((template) => {
          const look = LOOK[template.id] ?? { icon: FileText, color: '#3d5a80' }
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
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl" style={{ background: 'rgba(255,255,255,0.6)' }}>
              <MoreHorizontal className="size-[18px]" style={{ color: 'var(--muted)' }} />
            </span>
            <span className="text-sm font-semibold leading-tight">{expanded ? 'Show fewer' : 'More Templates'}</span>
          </button>
        )}
      </div>
    </section>
  )
}
