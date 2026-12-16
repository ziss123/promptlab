import { useState } from 'react'
import { Check, Copy, ExternalLink, Link2, Lock, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import type { EvaluationResult } from '@/lib/evaluation'

const ARC_STUDIO_URL = 'https://studio.arc.io/'

interface ImprovedCardProps {
  result: EvaluationResult | null
  busy: boolean
  /** The result is finished but hidden until the receipt transaction is confirmed. */
  locked: boolean
  onUseAsPrompt: (text: string) => void
  /** Shown only when the build links contract is configured. */
  onLinkApp?: () => void
  linkCount?: number
}

export function ImprovedCard({ result, busy, locked, onUseAsPrompt, onLinkApp, linkCount = 0 }: ImprovedCardProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    if (!result) return
    try {
      await navigator.clipboard.writeText(result.improved)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Copy failed so select the text and copy it by hand')
    }
  }

  return (
    <section className="glass-card flex flex-col rounded-3xl p-5 sm:p-6" aria-label="Improved prompt">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="icon-tile flex size-10 items-center justify-center rounded-xl">
            <Sparkles className="size-5" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="leading-tight">
            <h2 className="display text-xl font-semibold">Improved Prompt</h2>
            {result?.mode === 'arc-build' && (
              <p className="text-xs" style={{ color: 'var(--subtle)' }}>
                Arc Studio build brief
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => void copy()}
          disabled={!result}
          className="btn-ghost flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      {result ? (
        <div className="mt-4 flex flex-1 flex-col">
          <pre className="mono glass-inner max-h-[26rem] min-h-48 flex-1 overflow-auto whitespace-pre-wrap rounded-2xl p-4 text-[13px] leading-relaxed">{result.improved}</pre>

          {result.missing.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 text-xs font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
                Missing from your prompt
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.missing.map((item) => (
                  <span key={item} className="rounded-full px-3 py-1 text-xs font-medium" style={{ background: 'var(--surface-strong)', color: 'var(--ink-2)' }}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => onUseAsPrompt(result.improved)} className="btn-ghost flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
              <RefreshCw className="size-4" /> Evaluate again
            </button>
            {result.mode === 'arc-build' && (
              <a href={ARC_STUDIO_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
                Open Arc Studio <ExternalLink className="size-4" />
              </a>
            )}
            {result.mode === 'arc-build' && onLinkApp && (
              <button onClick={onLinkApp} className="btn-ghost flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold sm:col-span-2">
                <Link2 className="size-4" /> Link my app
                {linkCount > 0 && (
                  <span className="tabular-nums rounded-full px-2 py-0.5 text-xs" style={{ background: 'var(--surface-strong)', color: 'var(--accent)' }}>
                    {linkCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      ) : busy ? (
        <div className="mt-4 flex-1 space-y-3" aria-busy="true">
          <div className="h-48 animate-pulse rounded-2xl" style={{ background: 'rgba(255,255,255,0.06)' }} />
          <div className="h-6 w-2/3 animate-pulse rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }} />
        </div>
      ) : locked ? (
        <div className="glass-inner mt-4 flex min-h-64 flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center">
          <div className="icon-tile flex size-14 items-center justify-center rounded-2xl">
            <Lock className="size-6" style={{ color: 'var(--accent)' }} />
          </div>
          <h3 className="display mt-4 text-lg font-semibold">Your result is ready</h3>
          <p className="mt-1 max-w-xs text-sm text-pretty" style={{ color: 'var(--muted)' }}>
            Confirm the receipt in your wallet to reveal your improved prompt
          </p>
        </div>
      ) : (
        <div className="glass-inner mt-4 flex min-h-64 flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center">
          <div className="icon-tile flex size-14 items-center justify-center rounded-2xl">
            <ShieldCheck className="size-6" style={{ color: 'var(--accent)' }} />
          </div>
          <h3 className="display mt-4 text-lg font-semibold text-balance">Your improved prompt will appear here</h3>
          <p className="mt-1 max-w-xs text-sm text-pretty" style={{ color: 'var(--muted)' }}>
            Get a clearer and more actionable prompt
          </p>
        </div>
      )}
    </section>
  )
}
