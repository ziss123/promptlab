import { useMemo, useState } from 'react'
import { Check, Copy, ExternalLink, Link2, Loader2, Lock, Plus, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import type { EvaluationResult } from '@/lib/evaluation'

const ARC_STUDIO_URL = 'https://studio.arc.io/'
const READY_SCORE = 80

interface ImprovedCardProps {
  result: EvaluationResult | null
  busy: boolean
  /** The result is finished but hidden until the receipt transaction is confirmed. */
  locked: boolean
  /** What is in the prompt box right now, used to tell when nothing changed. */
  currentPrompt: string
  onUseAsPrompt: (text: string) => void
  /** Adds a labelled line for a missing item to the prompt box. */
  onAddToPrompt: (item: string) => void
  /** Shown only when the build links contract is configured. */
  onLinkApp?: () => void
  linkCount?: number
}

interface BriefPart {
  label: string | null
  body: string
}

/** Splits a brief into labelled parts such as Build and Network. Returns null for plain prose. */
function parseBrief(text: string): BriefPart[] | null {
  const chunks = text
    .split(/\n(?=[A-Z][A-Za-z ]{1,24}:[ \t])/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
  const parts = chunks.map((chunk): BriefPart => {
    const match = /^([A-Z][A-Za-z ]{1,24}):[ \t]*([\s\S]*)$/.exec(chunk)
    return match ? { label: match[1] ?? null, body: (match[2] ?? '').trim() } : { label: null, body: chunk }
  })
  return parts.filter((part) => part.label).length >= 2 ? parts : null
}

export function ImprovedCard({
  result,
  busy,
  locked,
  currentPrompt,
  onUseAsPrompt,
  onAddToPrompt,
  onLinkApp,
  linkCount = 0,
}: ImprovedCardProps) {
  const [copied, setCopied] = useState(false)
  const parts = useMemo(() => (result ? parseBrief(result.improved) : null), [result])
  const unchanged = result !== null && result.improved.trim() === currentPrompt.trim()
  const ready = result !== null && result.total >= READY_SCORE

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
    <section className="glass-card flex flex-col rounded-3xl p-4 sm:p-5" aria-label="Improved prompt">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="icon-tile flex size-10 items-center justify-center rounded-xl">
            <Sparkles className="size-5" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="leading-tight">
            <h2 className="display text-lg font-semibold">Improved Prompt</h2>
            {result?.mode === 'arc-build' && (
              <p className="text-[0.84rem]" style={{ color: 'var(--muted)' }}>
                Arc Studio build brief
              </p>
            )}
          </div>
        </div>
        {ready && (
          <span className="flex items-center gap-1 rounded-full px-3 py-1 text-[0.84rem] font-semibold" style={{ background: 'rgba(26,122,67,0.14)', color: 'var(--success)' }}>
            <Check className="size-3.5" /> Build ready
          </span>
        )}
      </div>

      {result ? (
        <div className="mt-4 flex flex-col">
          <div className="glass-inner max-h-[21rem] min-h-40 overflow-auto rounded-2xl p-4 text-[0.95rem] leading-relaxed">
            {parts ? (
              <div className="space-y-3">
                {parts.map((part, index) => (
                  <div key={`${part.label ?? 'text'}-${index}`}>
                    {part.label && (
                      <div className="text-[0.75rem] font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
                        {part.label}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap text-pretty">{part.body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="whitespace-pre-wrap text-pretty">{result.improved}</p>
            )}
          </div>

          {unchanged && (
            <p className="mt-3 text-[0.9rem]" style={{ color: 'var(--success)' }}>
              Nothing more to add so this version is ready to use
            </p>
          )}

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button onClick={() => void copy()} className="btn-primary flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? 'Copied' : 'Copy prompt'}
            </button>
            {result.mode === 'arc-build' ? (
              <a href={ARC_STUDIO_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
                Open Arc Studio <ExternalLink className="size-4" />
              </a>
            ) : (
              !unchanged && (
                <button onClick={() => onUseAsPrompt(result.improved)} className="btn-ghost flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
                  <RefreshCw className="size-4" /> Refine this version
                </button>
              )
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.875rem]">
            {result.mode === 'arc-build' && !unchanged && (
              <button onClick={() => onUseAsPrompt(result.improved)} className="flex min-h-9 items-center gap-1.5 font-semibold underline-offset-2 hover:underline" style={{ color: 'var(--accent)' }}>
                <RefreshCw className="size-3.5" /> Refine this version
              </button>
            )}
            {result.mode === 'arc-build' && onLinkApp && (
              <button onClick={onLinkApp} className="flex min-h-9 items-center gap-1.5 font-semibold underline-offset-2 hover:underline" style={{ color: 'var(--accent)' }}>
                <Link2 className="size-3.5" /> Built your app so link it here
                {linkCount > 0 && (
                  <span className="tabular-nums rounded-full px-2 py-0.5 text-[0.75rem]" style={{ background: 'var(--surface-strong)' }}>
                    {linkCount}
                  </span>
                )}
              </button>
            )}
          </div>

          {result.missing.length > 0 && (
            <div className="mt-3 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
              <div className="mb-2 text-[0.75rem] font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
                Missing from your prompt
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.missing.map((item) => (
                  <button
                    key={item}
                    onClick={() => onAddToPrompt(item)}
                    title="Add to your prompt"
                    className="flex max-w-full items-center gap-1 rounded-full px-3 py-1.5 text-left text-[0.84rem] font-medium transition-colors hover:brightness-95"
                    style={{ background: 'var(--surface-strong)', color: 'var(--ink-2)', boxShadow: '0 0 0 1px var(--border)' }}
                  >
                    <Plus className="size-3.5 shrink-0" />
                    <span className="line-clamp-2">{item}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : busy ? (
        <div className="mt-4 space-y-3" aria-busy="true">
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--muted)' }}>
            <Loader2 className="size-4 animate-spin" /> Scoring your prompt
          </div>
          <div className="h-40 animate-pulse rounded-2xl" style={{ background: 'rgba(92,56,22,0.1)' }} />
          <div className="h-6 w-2/3 animate-pulse rounded-full" style={{ background: 'rgba(92,56,22,0.1)' }} />
        </div>
      ) : locked ? (
        <div className="glass-inner mt-4 flex min-h-52 flex-col items-center justify-center rounded-2xl p-6 text-center">
          <div className="icon-tile flex size-14 items-center justify-center rounded-2xl">
            <Lock className="size-6" style={{ color: 'var(--accent)' }} />
          </div>
          <h3 className="display mt-4 text-lg font-semibold">Your result is ready</h3>
          <p className="mt-1 max-w-xs text-sm text-pretty" style={{ color: 'var(--muted)' }}>
            Confirm the receipt in your wallet to reveal your improved prompt
          </p>
        </div>
      ) : (
        <div className="glass-inner mt-4 flex min-h-52 flex-col items-center justify-center rounded-2xl p-6 text-center">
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
